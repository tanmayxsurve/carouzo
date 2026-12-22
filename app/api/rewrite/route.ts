import { NextResponse } from "next/server";
import { z } from "zod";
import type { Slide } from "@/lib/deck";
import { generatedSlideSchema } from "@/lib/generation";
import { callGeminiJson, extractJson } from "@/lib/server/gemini";
import {
  getMonthlyGenerations,
  getUserPlan,
  incrementMonthlyGenerations,
} from "@/lib/server/data";
import { apiError, readJsonBody, requireUserAndDb } from "@/lib/server/http";
import { rewriteRequestSchema } from "@/lib/server/validation";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

const REWRITE_SCHEMA = {
  type: "object",
  properties: { slides: { type: "array", items: REWRITE_SLIDE_SCHEMA } },
  required: ["slides"],
};

/** Copy-only shape: layout and image are owned by the original slide. */
const rewrittenSlideSchema = generatedSlideSchema.omit({
  layout: true,
  imageQuery: true,
});

type RewriteFields = z.infer<typeof rewrittenSlideSchema>;

function buildSystem(target: "deck" | "slide") {
  return [
    "You are a senior social media carousel copywriter.",
    target === "deck"
      ? "Rewrite EVERY slide of the provided carousel based on the user's instruction, keeping the exact same number of slides and each slide's meaning."
      : "Rewrite the requested slide based on the user's instruction.",
    "Layouts are fixed — only return copy for the fields each slide already uses.",
    "For list slides return 3-5 tight bullets. For quote slides put the quote in headline and the author in quoteAuthor.",
    "Wrap 1-2 key words in *asterisks* for a colour highlight — at most one highlight per field.",
    "No hashtags, no emojis, no markdown links, no quotation marks around headlines.",
    "Return JSON only matching the schema.",
  ].join("\n");
}

/** Applies AI copy onto an original slide, keeping id, layout, and image. */
function mergedSlide(original: Slide, src: RewriteFields): Slide {
  const bullets = src.bullets
    ?.map((b) => b.trim())
    .filter(Boolean);
  return {
    ...original,
    kicker: src.kicker?.trim() || original.kicker,
    headline: src.headline.trim() || original.headline,
    body: src.body?.trim() || original.body,
    bullets: bullets?.length ? bullets : original.bullets,
    quoteAuthor: src.quoteAuthor?.trim() || original.quoteAuthor,
  };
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
    return apiError(400, "bad_request", parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  const { target, slideId, instruction, deck } = parsed.data;

  if (target === "slide" && !slideId) {
    return apiError(400, "bad_request", "Missing slide id.");
  }

  // Monthly quota — rewrites consume the same AI credits as generations.
  const plan = await getUserPlan(auth.db, auth.userId);
  const used = await getMonthlyGenerations(auth.db, auth.userId);
  if (used >= plan.limit) {
    return apiError(
      429,
      "quota_exceeded",
      `You've reached this month's limit of ${plan.limit} AI carousels. It resets on the 1st.`
    );
  }

  const originalSlides: Slide[] = deck.slides;
  const targetIndex =
    target === "slide" ? originalSlides.findIndex((s) => s.id === slideId) : -1;
  if (target === "slide" && targetIndex < 0) {
    return apiError(404, "not_found", "Slide not found.");
  }

  // Only send the slide being rewritten when targeting one slide — cheaper
  // and keeps the model focused.
  const contextSlides =
    target === "slide" ? [originalSlides[targetIndex]] : originalSlides;

  let output: unknown;
  try {
    const text = await callGeminiJson({
      system: buildSystem(target),
      contents:
        `Carousel: "${deck.title}" (${deck.platform})\n\n` +
        `Current slides (JSON):\n${JSON.stringify(contextSlides)}\n\n` +
        `User instruction: ${instruction}\n\n` +
        `Rewrite, return JSON only:`,
      schema: REWRITE_SCHEMA,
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
    if (target === "slide" && i !== targetIndex) return orig;
    return mergedSlide(orig, rewritten[target === "slide" ? 0 : i]);
  });

  try {
    await incrementMonthlyGenerations(auth.db, auth.userId);
  } catch (err) {
    console.error("Usage increment failed:", err);
  }

  return NextResponse.json({ slides: merged });
}