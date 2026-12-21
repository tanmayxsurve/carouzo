import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  generateRequestSchema,
  generatedCarouselSchema,
  normalizeGenerated,
  type GenerateResponse,
  type GeneratedSlide,
} from "@/lib/generation";
import { pickStockImage, stockConfigured } from "@/lib/images";
import type { SlideImage } from "@/lib/deck";
import { getTemplate } from "@/lib/templates";
import { getCurrentUserId } from "@/lib/server/auth";
import { getBindings } from "@/lib/server/cloudflare";
import {
  getMonthlyGenerations,
  incrementMonthlyGenerations,
} from "@/lib/server/data";

export const runtime = "nodejs";
export const maxDuration = 60;

// Simple in-memory rate limit (per instance).
const WINDOW_MS = 5 * 60 * 1000;
const MAX_PER_WINDOW = 12;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    slides: {
      type: "array",
      items: {
        type: "object",
        properties: {
          layout: {
            type: "string",
            enum: ["cover", "text", "image", "quote", "list", "cta"],
          },
          kicker: { type: "string" },
          headline: { type: "string" },
          body: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
          quoteAuthor: { type: "string" },
          imageQuery: { type: "string" },
        },
        required: ["layout", "headline"],
      },
    },
  },
  required: ["title", "slides"],
};

const MIDDLE_LAYOUTS = [
  "text",
  "list",
  "text",
  "image",
  "quote",
  "list",
  "text",
  "image",
] as const;

function buildSystemPrompt(opts: {
  platform: string;
  slideCount: number;
  tone?: string;
  coverUsesImage: boolean;
}): string {
  const middleCount = Math.max(0, opts.slideCount - 2);
  const middlePlan = MIDDLE_LAYOUTS.slice(0, middleCount).join(", ");
  const toneLine = opts.tone
    ? `Match this tone: ${opts.tone}.`
    : "Choose the most engaging tone for the topic.";
  const platformLine =
    opts.platform === "linkedin"
      ? "The audience is on LinkedIn: professional, insight-driven, generous with practical advice. No fluff, no corporate clichés."
      : "The audience is on Instagram: visual, fast-moving, friendly and scroll-stopping. Short lines, strong hooks.";

  return [
    "You are a senior social media strategist and carousel copywriter.",
    "You write tight, high-retention carousel posts that people actually swipe through and save.",
    "",
    "Return JSON only, matching the provided schema.",
    `The carousel must have exactly ${opts.slideCount} slides.`,
    `- Slide 1 layout: "cover".`,
    opts.coverUsesImage
      ? `- Cover: kicker (2-4 words), headline (max 9 words), body (max 20 words), imageQuery (concrete stock-photo search phrase for the background image, e.g. "calm sunrise ocean horizon").`
      : `- Cover: kicker (2-4 words), headline (max 9 words), body (max 20 words).`,
    `- Middle slides in this exact layout order: ${middlePlan || "(none)"}.`,
    `- Slide ${opts.slideCount} layout: "cta".`,
    "",
    "Field rules by layout:",
    '- "text": kicker is a short section label like "01 — The shift" (vary the wording, not always numbered), headline (max 8 words), body (16-34 words, one clear idea, conversational).',
    '- "list": kicker, headline (max 8 words), bullets: 3-5 items, each max 10 words, parallel and concrete, no numbers or bullets inside the strings.',
    '- "image": kicker, headline (max 7 words), body (max 16 words), imageQuery (2-5 word concrete stock-photo search phrase describing a real photograph, e.g. "person writing notebook desk").',
    '- "quote": headline is the quote itself (max 16 words), quoteAuthor is a name or role — use "Your Name" only if it is an original line, optional kicker, no body.',
    '- "cta": kicker (2-4 words), headline (max 8 words), body (max 20 words) telling people what to do next (save, follow, share, comment).',
    "",
    "Writing rules:",
    "- Wrap 1-2 key words in *asterisks* in headlines, bodies and bullets to mark them for a colour highlight, e.g. \"Publish before you feel *ready*\". Use sparingly — at most one highlight per field.",
    "- Make every headline earn the next swipe. No hashtags, no emojis, no markdown links, no numbering inside bullet strings.",
    "- Write in the same language as the user's input (default English).",
    `- ${toneLine}`,
    `- ${platformLine}`,
    "- title: a short internal project title, max 8 words, no hashtags.",
  ].join("\n");
}

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Model did not return JSON");
  }
}

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      {
        error: "unauthorized",
        message: "Please sign in to generate a carousel.",
      },
      { status: 401 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "rate_limited", message: "You're going a bit fast — try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request", message: "Invalid request." }, { status: 400 });
  }
  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "bad_request",
        message: parsed.error.issues[0]?.message ?? "Invalid request.",
      },
      { status: 400 }
    );
  }
  const input = parsed.data;

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_key",
        message:
          "AI generation isn't configured yet. Add GEMINI_API_KEY to .env.local and restart the server — or start from a sample deck instead.",
      },
      { status: 503 }
    );
  }

  const { DB } = await getBindings();
  const parsedLimit = Number(process.env.FREE_MONTHLY_GENERATIONS);
  const monthlyLimit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 30;
  if (DB) {
    try {
      const used = await getMonthlyGenerations(DB, userId);
      if (used >= monthlyLimit) {
        return NextResponse.json(
          {
            error: "quota_exceeded",
            message: `You've reached this month's limit of ${monthlyLimit} AI carousels. It resets on the 1st.`,
          },
          { status: 429 }
        );
      }
    } catch (err) {
      console.error("Usage check failed:", err);
    }
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const template = getTemplate(input.templateId);
  const coverUsesImage = template.coverHasImage;

  const sourceText =
    input.mode === "topic"
      ? `Topic: ${input.topic}`
      : `Turn the following content into a carousel, keeping the strongest ideas and the author's voice:\n\n${input.text}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: `${sourceText}\n\nPlatform: ${input.platform}. Slides: ${input.slideCount}.${
        input.tone ? ` Tone: ${input.tone}.` : ""
      }`,
      config: {
        systemInstruction: buildSystemPrompt({
          platform: input.platform,
          slideCount: input.slideCount,
          tone: input.tone || undefined,
          coverUsesImage,
        }),
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_SCHEMA,
        temperature: 0.9,
        maxOutputTokens: 8192,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from model");
    const json = extractJson(text);
    const validated = generatedCarouselSchema.safeParse(json);
    if (!validated.success) {
      console.error("Schema mismatch:", validated.error.issues.slice(0, 3));
      throw new Error("Model returned unexpected JSON");
    }

    // Fetch a stock photo for every slide that needs one.
    const needsImage = (s: GeneratedSlide, i: number) =>
      s.layout === "image" || (i === 0 && coverUsesImage);
    const images: Record<number, SlideImage | null> = {};
    let imagesSkipped = false;

    if (stockConfigured()) {
      const rawSlides = validated.data.slides.slice(0, input.slideCount);
      const results = await Promise.all(
        rawSlides.map(async (s, i) => {
          if (!needsImage(s, i)) return [i, null] as const;
          const query = s.imageQuery || s.headline;
          const img = await pickStockImage(query);
          return [i, img ? { src: img.src, alt: img.alt, credit: img.credit, creditUrl: img.creditUrl } : null] as const;
        })
      );
      for (const [i, img] of results) images[i] = img;
    } else {
      imagesSkipped = true;
    }

    const clean = normalizeGenerated(validated.data, {
      slideCount: input.slideCount,
      templateId: input.templateId,
      images,
    });

    const payload: GenerateResponse = {
      title: clean.title,
      templateId: input.templateId,
      slides: clean.slides,
      imagesSkipped,
    };
    if (DB) {
      try {
        await incrementMonthlyGenerations(DB, userId);
      } catch (err) {
        console.error("Usage increment failed:", err);
      }
    }
    return NextResponse.json(payload);
  } catch (err) {
    console.error("Generate error:", err);
    const message =
      err instanceof Error && /API key|PERMISSION_DENIED|UNAUTHENTICATED/i.test(err.message)
        ? "The Gemini API key was rejected. Check GEMINI_API_KEY in .env.local."
        : err instanceof Error && /NOT_FOUND|no longer available to new users|is not found for API version/i.test(err.message)
          ? `The Gemini model "${model}" isn't available. Set GEMINI_MODEL in .env.local to a supported model (e.g. gemini-3.5-flash-lite) and restart the server.`
          : "The AI couldn't finish that carousel. Try again, or shorten your input.";
    return NextResponse.json({ error: "generation_failed", message }, { status: 502 });
  }
}
