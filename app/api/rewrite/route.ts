import { NextResponse } from "next/server";
import { z } from "zod";
import type { Slide, SlideImage } from "@/lib/deck";
import {
  generatedSlideSchema,
  normalizeGenerated,
  type GeneratedCarousel,
} from "@/lib/generation";
import { pickStockImage, stockConfigured } from "@/lib/images";
import { getTemplate } from "@/lib/templates";
import { callGeminiJson, extractJson } from "@/lib/server/gemini";
import {
  getMonthlyGenerations,
  getUserPlan,
  incrementMonthlyGenerations,
} from "@/lib/server/data";
import type { PlanStatus } from "@/lib/plan";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { rewriteRequestSchema } from "@/lib/server/validation";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LAYOUT_ENUM = ["cover", "text", "image", "quote", "list", "cta"];

/** Single-slide rewrite: copy fields only, layout/image stay untouched. */
const REWRITE_SLIDE_SCHEMA = {
  type: "object",
  properties: {
    kicker: { type: "string" },
    headline: { type: "string" },
    body: { type: "string" },
    bullets: { type: "array", items: { type: "string" } },
    quoteAuthor: { type: "string" },
  },
  required: ["headline"],
};

const REWRITE_SLIDE_RESPONSE = {
  type: "object",
  properties: { slides: { type: "array", items: REWRITE_SLIDE_SCHEMA } },
  required: ["slides"],
};

/** Whole-carousel rewrite: topic, title, slide count and layouts may change. */
const DECK_REWRITE_SLIDE_SCHEMA = {
  type: "object",
  properties: {
    layout: { type: "string", enum: LAYOUT_ENUM },
    kicker: { type: "string" },
    headline: { type: "string" },
    body: { type: "string" },
    bullets: { type: "array", items: { type: "string" } },
    quoteAuthor: { type: "string" },
    imageQuery: { type: "string" },
  },
  required: ["layout", "headline"],
};

const DECK_REWRITE_RESPONSE = {
  type: "object",
  properties: {
    title: { type: "string" },
    slides: { type: "array", items: DECK_REWRITE_SLIDE_SCHEMA },
  },
  required: ["title", "slides"],
};

/** Copy-only shape for single-slide rewrites. */
const rewrittenSlideSchema = generatedSlideSchema.omit({
  layout: true,
  imageQuery: true,
});

const rewrittenDeckSchema = z.object({
  title: z.string().max(300),
  slides: z.array(generatedSlideSchema).min(1).max(20),
});

type RewriteFields = z.infer<typeof rewrittenSlideSchema>;

const FIELD_RULES = [
  "Field rules by layout:",
  '- "text": kicker is a short section label like "01 — The shift" (vary the wording, not always numbered), headline (max 8 words), body (16-34 words, one clear idea, conversational).',
  '- "list": kicker, headline (max 8 words), bullets: 3-5 items, each max 10 words, parallel and concrete, no numbers or bullets inside the strings.',
  '- "image": kicker, headline (max 7 words), body (max 16 words), imageQuery (2-5 word concrete stock-photo search phrase describing a real photograph, e.g. "person writing notebook desk").',
  '- "quote": headline is the quote itself (max 16 words), quoteAuthor is a name or role — use "Your Name" only if it is an original line, optional kicker, no body.',
  '- "cta": kicker (2-4 words), headline (max 8 words), body (max 20 words) telling people what to do next (save, follow, share, comment).',
];

const HIGHLIGHT_RULE =
  '- Wrap 1-2 key words in *asterisks* in headlines, bodies and bullets to mark them for a colour highlight, e.g. "Publish before you feel *ready*". Use sparingly — at most one highlight per field.';

function buildSlideSystem() {
  return [
    "You are a senior social media carousel copywriter.",
    "Rewrite the requested slide based on the user's instruction.",
    "Layouts are fixed — only return copy for the fields this slide already uses.",
    "For list slides return 3-5 tight bullets. For quote slides put the quote in headline and the author in quoteAuthor.",
    HIGHLIGHT_RULE,
    "No hashtags, no emojis, no markdown links, no quotation marks around headlines.",
    "Return JSON only matching the schema.",
  ].join("\n");
}

function buildDeckSystem(opts: {
  slideCount: number;
  platform: string;
  coverUsesImage: boolean;
}) {
  const platformLine =
    opts.platform === "linkedin"
      ? "The audience is on LinkedIn: professional, insight-driven, generous with practical advice. No fluff, no corporate clichés."
      : "The audience is on Instagram: visual, fast-moving, friendly and scroll-stopping. Short lines, strong hooks.";
  return [
    "You are a senior social media strategist and carousel copywriter editing an existing carousel.",
    "Follow the user's instruction closely:",
    '- If the instruction asks for a different topic or a specific number of slides (e.g. "top 5 places to visit in Goa in 10 slides"), rewrite the entire carousel for that topic and return EXACTLY that many slides.',
    `- If the instruction asks to add or remove slides, adjust the count accordingly.`,
    `- Otherwise keep the current number of slides (${opts.slideCount}) and improve the copy as asked.`,
    "Always return between 2 and 20 slides: slide 1 with layout \"cover\", the last slide with layout \"cta\", and choose layouts (text, list, image, quote) for middle slides that fit the content best.",
    opts.coverUsesImage
      ? "The cover template supports a background image — include a concrete imageQuery on the cover slide."
      : "Do not add an imageQuery to the cover slide.",
    "",
    ...FIELD_RULES,
    "",
    "Writing rules:",
    HIGHLIGHT_RULE,
    '- For "image" slides always give an imageQuery describing the visual that matches the NEW slide content (used to fetch a fresh stock photo).',
    "- Make every headline earn the next swipe. No hashtags, no emojis, no markdown links, no numbering inside bullet strings.",
    "- Write in the same language as the existing carousel or the user's instruction (default English).",
    `- ${platformLine}`,
    "- title: an updated short project title for the carousel, max 8 words, no hashtags.",
    "Return JSON only matching the schema.",
  ].join("\n");
}

/** Applies AI copy onto an original slide, keeping id, layout, and image. */
function mergedSlide(original: Slide, src: RewriteFields): Slide {
  const bullets = src.bullets?.map((b) => b.trim()).filter(Boolean);
  return {
    ...original,
    kicker: src.kicker?.trim() || original.kicker,
    headline: src.headline.trim() || original.headline,
    body: src.body?.trim() || original.body,
    bullets: bullets?.length ? bullets : original.bullets,
    quoteAuthor: src.quoteAuthor?.trim() || original.quoteAuthor,
  };
}

/** Uploaded/data-URL photos are user-owned and never replaced on rewrite. */
function isCustomImage(src: string) {
  return !src.includes("images.unsplash.com");
}

export async function POST(req: Request) {
  const auth = await requireUserAndDb();
  if (!auth.ok) return auth.response;

  if (rateLimited(clientIp(req))) {
    return apiError(429, "rate_limited", "You're going a bit fast — try again in a few minutes.");
  }

  const body = await readJsonBody(req, 300_000);
  if (!body.ok) return body.response;
  const parsed = rewriteRequestSchema.safeParse(body.data);
  if (!parsed.success) {
    return apiError(
      400,
      "bad_request",
      parsed.error.issues[0]?.message ?? "Invalid request."
    );
  }
  const { target, slideId, instruction, deck } = parsed.data;

  if (target === "slide" && !slideId) {
    return apiError(400, "bad_request", "Missing slide id.");
  }

  // Monthly quota — rewrites consume the same AI credits as generations.
  const plan = await getUserPlan(auth.db, auth.userId);
  const used = await getMonthlyGenerations(auth.db, auth.userId);
  if (used >= plan.limit) {
    const usage: PlanStatus = { ...plan, used, remaining: 0 };
    return NextResponse.json(
      {
        error: "quota_exceeded",
        message: `You've reached this month's limit of ${plan.limit} AI carousels. It resets on the 1st.`,
        usage,
      },
      { status: 429 }
    );
  }

  const originalSlides: Slide[] = deck.slides;
  const targetIndex =
    target === "slide" ? originalSlides.findIndex((s) => s.id === slideId) : -1;
  if (target === "slide" && targetIndex < 0) {
    return apiError(404, "not_found", "Slide not found.");
  }

  const compactSlides = (slides: Slide[]) =>
    slides.map((s) => ({
      layout: s.layout,
      kicker: s.kicker,
      headline: s.headline,
      body: s.body,
      bullets: s.bullets,
      quoteAuthor: s.quoteAuthor,
      ...(s.image ? { hasImage: true } : {}),
    }));

  const contextSlides =
    target === "slide" ? compactSlides([originalSlides[targetIndex]]) : compactSlides(originalSlides);

  let output: unknown;
  try {
    const text = await callGeminiJson({
      system:
        target === "deck"
          ? buildDeckSystem({
              slideCount: originalSlides.length,
              platform: deck.platform,
              coverUsesImage: getTemplate(deck.templateId).coverHasImage,
            })
          : buildSlideSystem(),
      contents:
        `Carousel title: "${deck.title}" (${deck.platform})\n\n` +
        `Current slides (JSON):\n${JSON.stringify(contextSlides)}\n\n` +
        `User instruction: ${instruction}\n\n` +
        `Rewrite, return JSON only:`,
      schema: target === "deck" ? DECK_REWRITE_RESPONSE : REWRITE_SLIDE_RESPONSE,
      temperature: 0.85,
    });
    output = extractJson(text);
  } catch (err) {
    console.error("Rewrite error:", err);
    const message =
      err instanceof Error && /API key|PERMISSION_DENIED|UNAUTHENTICATED/i.test(err.message)
        ? "The Gemini API key was rejected. Check GEMINI_API_KEY in .env.local."
        : err instanceof Error && /high demand|UNAVAILABLE|503|quota/i.test(err.message)
          ? "The AI service is busy right now — try again in a minute."
          : "The AI couldn't rewrite that. Try again, or shorten your instruction.";
    return apiError(502, "rewrite_failed", message);
  }

  let responsePayload: { slides: Slide[]; title?: string };

  if (target === "deck") {
    const parsedDeck = rewrittenDeckSchema.safeParse(output);
    if (!parsedDeck.success) {
      return apiError(502, "rewrite_failed", "The AI returned an unexpected response.");
    }
    const raw: GeneratedCarousel = parsedDeck.data;

    // Fetch fresh stock photos for image slides (in parallel). Slide 1 and the
    // last slide are forced to cover/cta by normalizeGenerated, so only
    // middle slides can end up as "image".
    const images: Record<number, SlideImage | null> = {};
    const imageIndexes = raw.slides
      .map((s, i) => (s.layout === "image" && i > 0 && i < raw.slides.length - 1 ? i : -1))
      .filter((i) => i >= 0);
    await Promise.all(
      imageIndexes.map(async (i) => {
        const orig = originalSlides[i];
        if (orig?.layout === "image" && orig.image && isCustomImage(orig.image.src)) {
          images[i] = orig.image;
          return;
        }
        if (stockConfigured()) {
          const query = raw.slides[i].imageQuery || raw.slides[i].headline;
          const img = await pickStockImage(query);
          if (img) {
            images[i] = {
              src: img.src,
              alt: img.alt,
              credit: img.credit,
              creditUrl: img.creditUrl,
            };
            return;
          }
        }
        images[i] = orig?.image ?? null;
      })
    );

    const normalized = normalizeGenerated(raw, {
      slideCount: raw.slides.length,
      templateId: deck.templateId,
      images,
    });
    // Keep ids stable where possible so the selected slide / undo state hold.
    const slides = normalized.slides.map((s, i) => ({
      ...s,
      id: originalSlides[i]?.id ?? s.id,
    }));
    responsePayload = { title: normalized.title, slides };
  } else {
    const candidate = (output as { slides?: unknown })?.slides;
    if (!Array.isArray(candidate) || candidate.length !== contextSlides.length) {
      return apiError(502, "rewrite_failed", "The AI returned an unexpected response.");
    }
    const rewritten: RewriteFields[] = [];
    for (const c of candidate) {
      const v = rewrittenSlideSchema.safeParse(c);
      if (!v.success) {
        return apiError(502, "rewrite_failed", "The AI returned an unexpected response.");
      }
      rewritten.push(v.data);
    }
    const merged: Slide[] = originalSlides.map((orig, i) => {
      if (i !== targetIndex) return orig;
      return mergedSlide(orig, rewritten[0]);
    });
    responsePayload = { slides: merged };
  }

  let usage: PlanStatus | undefined;
  try {
    await incrementMonthlyGenerations(auth.db, auth.userId);
    const nextUsed = used + 1;
    usage = {
      ...plan,
      used: nextUsed,
      remaining: Math.max(0, plan.limit - nextUsed),
    };
  } catch (err) {
    console.error("Usage increment failed:", err);
  }

  return NextResponse.json(usage ? { ...responsePayload, usage } : responsePayload);
}
