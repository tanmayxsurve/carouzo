import { z } from "zod";
import {
  ASPECT_IDS,
  PLATFORM_IDS,
  TEMPLATE_IDS,
  getDefaultAspect,
  getPalette,
  isAspectSupported,
  uid,
  type Aspect,
  type Brand,
  type Deck,
  type Platform,
  type Slide,
  type SlideLayout,
  type TemplateId,
} from "./deck";
import { getTemplate, resolveTemplateId } from "./templates";

/** Audience/tone guidance shared by generation and rewrite prompts. */
export function platformAudienceLine(platform: Platform): string {
  switch (platform) {
    case "linkedin":
      return "The audience is on LinkedIn: professional, insight-driven, generous with practical advice. No fluff, no corporate clichés.";
    case "tiktok":
      return "The audience is on TikTok: fast-paced, native, trend-aware and entertainment-first. Strong hooks, short punchy lines and a clear payoff.";
    case "facebook":
      return "The audience is on Facebook: broad, conversational and community-minded. Clear, useful, easy-to-scan copy without jargon.";
    case "threads":
      return "The audience is on Threads: conversational, candid and community-driven. Warm, opinionated, reply-worthy lines.";
    case "pinterest":
      return "The audience is on Pinterest: idea-seeking and visual, often planning or saving for later. Concrete, useful, aspirational copy.";
    case "instagram":
    default:
      return "The audience is on Instagram: visual, fast-moving, friendly and scroll-stopping. Short lines, strong hooks.";
  }
}

export const TONES = [
  { id: "", label: "Auto" },
  { id: "educational", label: "Educational" },
  { id: "bold", label: "Bold & punchy" },
  { id: "storytelling", label: "Storytelling" },
  { id: "friendly", label: "Friendly" },
] as const;

export const generateRequestSchema = z
  .object({
    mode: z.enum(["topic", "text", "url"]),
    topic: z.string().trim().max(300).optional(),
    text: z.string().trim().max(6000).optional(),
    url: z.string().trim().max(2000).optional(),
    platform: z.enum(PLATFORM_IDS),
    aspect: z.enum(ASPECT_IDS).optional(),
    slideCount: z
      .number()
      .int()
      .min(4, "A carousel needs at least 4 slides.")
      .max(10, "Carousels can have at most 10 slides."),
    tone: z.string().max(32).optional(),
    templateId: z.preprocess(
      (value) => resolveTemplateId(value) ?? value,
      z.enum(TEMPLATE_IDS)
    ),
  })
  .superRefine((v, ctx) => {
    if (v.mode === "topic" && (!v.topic || v.topic.length < 3)) {
      ctx.addIssue({
        code: "custom",
        message: "Describe your topic in a few words.",
        path: ["topic"],
      });
    }
    if (v.mode === "text" && (!v.text || v.text.length < 20)) {
      ctx.addIssue({
        code: "custom",
        message: "Paste at least a couple of sentences.",
        path: ["text"],
      });
    }
    if (
      v.mode === "url" &&
      (!v.url || !/^https?:\/\/.+/i.test(v.url))
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Paste a valid link that starts with http:// or https://",
        path: ["url"],
      });
    }
    if (v.aspect && !isAspectSupported(v.platform, v.aspect)) {
      ctx.addIssue({
        code: "custom",
        message: "That format isn't available for this platform.",
        path: ["aspect"],
      });
    }
  });

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

const SLIDE_COUNT_WORDS: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

/**
 * Detects an explicit slide count in a topic prompt, e.g. "in 10 slides",
 * "a 5-slide carousel" or "ten slides". Returns null when none is mentioned.
 */
export function parseRequestedSlideCount(text: string): number | null {
  const digit = text.match(/\b(\d{1,2})\s*[- ]?\s*(?:slides?|pages?|cards?)\b/i);
  if (digit) {
    const n = Number(digit[1]);
    if (n >= 1 && n <= 20) return n;
  }
  const words = Object.keys(SLIDE_COUNT_WORDS).join("|");
  const word = text.match(
    new RegExp(`\\b(${words})\\s*[- ]?\\s*(?:slides?|pages?|cards?)\\b`, "i")
  );
  if (word) return SLIDE_COUNT_WORDS[word[1].toLowerCase()] ?? null;
  return null;
}

/** Removes explicit slide-count phrases (e.g. "in 10 slides") from a topic. */
export function stripSlideCountPhrase(text: string): string {
  const words = Object.keys(SLIDE_COUNT_WORDS).join("|");
  const re = new RegExp(
    `\\s*(?:\\b(?:in|into|with|as|across|using|of)\\s+)?\\b(?:\\d{1,2}|${words})\\s*[- ]?\\s*(?:slides?|pages?|cards?)\\b`,
    "gi"
  );
  const cleaned = text
    .replace(re, " ")
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned.length >= 3 ? cleaned : text;
}

const LIST_NOUNS = [
  "places",
  "tips",
  "lessons",
  "ways",
  "habits",
  "steps",
  "reasons",
  "mistakes",
  "ideas",
  "tools",
  "books",
  "apps",
  "destinations",
  "things",
  "rules",
  "strategies",
  "secrets",
  "examples",
  "resources",
  "benefits",
  "skills",
  "foods",
  "spots",
  "beaches",
  "towns",
  "cities",
  "countries",
  "websites",
  "signs",
  "questions",
  "templates",
  "tricks",
  "hacks",
  "facts",
  "myths",
  "activities",
  "attractions",
  "restaurants",
  "hotels",
  "cafes",
  "gadgets",
  "products",
  "services",
  "trends",
  "predictions",
  "principles",
] as const;

function parseListCount(
  text: string
): { count: number; noun: string } | null {
  const nounPattern = LIST_NOUNS.join("|");
  const words = Object.keys(SLIDE_COUNT_WORDS).join("|");
  const numPattern = `\\d{1,2}|${words}`;
  const re = new RegExp(
    `\\b(${numPattern})\\s+(?:[a-z0-9'-]+\\s+){0,2}?(${nounPattern})\\b`,
    "i"
  );
  const m = text.match(re);
  if (!m) return null;
  const raw = m[1].toLowerCase();
  const count = /^\d+$/.test(raw) ? Number(raw) : SLIDE_COUNT_WORDS[raw];
  if (!count || count < 1 || count > 20) return null;
  return { count, noun: m[2].toLowerCase() };
}

export type TopicAnalysis = {
  /** Slide count explicitly asked for in the prompt ("in 10 slides"). */
  requestedSlides: number | null;
  /** Item count implied by the topic ("top 5 places", "5 tips"). */
  listCount: number | null;
  listNoun: string | null;
  /** Slide count that fits the topic cleanly (cover + items + CTA). */
  recommendedSlides: number | null;
};

/** Extracts slide-count and list-size intent from a topic prompt. */
export function analyzeTopicPrompt(text: string): TopicAnalysis {
  const requestedSlides = parseRequestedSlideCount(text);
  const list = parseListCount(text);
  const recommendedSlides = list
    ? Math.min(10, Math.max(4, list.count + 2))
    : requestedSlides !== null
      ? Math.min(10, Math.max(4, requestedSlides))
      : null;
  return {
    requestedSlides,
    listCount: list?.count ?? null,
    listNoun: list?.noun ?? null,
    recommendedSlides,
  };
}

export const generatedSlideSchema = z.object({
  layout: z.enum(["cover", "text", "image", "quote", "list", "cta"]),
  kicker: z.string().optional(),
  headline: z.string(),
  body: z.string().optional(),
  bullets: z.array(z.string()).optional(),
  quoteAuthor: z.string().optional(),
  imageQuery: z.string().optional(),
});

export const generatedCarouselSchema = z.object({
  title: z.string(),
  slides: z.array(generatedSlideSchema).min(1),
});

export type GeneratedSlide = z.infer<typeof generatedSlideSchema>;
export type GeneratedCarousel = z.infer<typeof generatedCarouselSchema>;

export type GenerateResponse = {
  title: string;
  templateId: TemplateId;
  slides: Slide[];
  imagesSkipped?: boolean;
  /** Authoritative credit snapshot after this generation (cloud mode). */
  usage?: import("./plan").PlanStatus;
};

/** Cleans up AI output and turns it into editor-ready slides. */
export function normalizeGenerated(
  raw: GeneratedCarousel,
  opts: { slideCount: number; templateId: TemplateId; images: Record<number, Slide["image"]> }
): { title: string; slides: Slide[] } {
  const slides = raw.slides.slice(0, opts.slideCount).map((s, i, arr) => {
    const isFirst = i === 0;
    const isLast = i === arr.length - 1;
    let layout: SlideLayout = s.layout;
    if (isFirst) layout = "cover";
    else if (isLast) layout = "cta";
    else if (layout === "cover" || layout === "cta") layout = "text";

    const clean = (t?: string) =>
      t ? t.replace(/\s+/g, " ").trim() : undefined;

    let bullets = s.bullets?.map((b) => clean(b) ?? "").filter(Boolean);
    if (layout === "list" && (!bullets || bullets.length < 2)) {
      bullets = (s.body ?? "")
        .split(/\n|(?:^|\s)[-•*]\s+/)
        .map((b) => clean(b) ?? "")
        .filter((b) => b.length > 3)
        .slice(0, 5);
      if (bullets.length < 2) {
        bullets = ["Add your first point", "Add your second point", "Add your third point"];
      }
    }
    if (bullets) bullets = bullets.map((b) => b.replace(/^\s*(\d+[.)]|[-•])\s*/, ""));

    return {
      id: uid(),
      layout,
      kicker: clean(s.kicker),
      headline: clean(s.headline) ?? "Untitled slide",
      body: clean(s.body),
      bullets: layout === "list" ? bullets : undefined,
      quoteAuthor: layout === "quote" ? clean(s.quoteAuthor) ?? "Your Name" : undefined,
      image:
        layout === "image" || (layout === "cover" && opts.images[i])
          ? opts.images[i] ?? null
          : null,
    } satisfies Slide;
  });

  return {
    title: raw.title.trim().slice(0, 90) || "Untitled carousel",
    slides,
  };
}

export function deckFromGenerated(
  title: string,
  slides: Slide[],
  opts: {
    platform: Platform;
    aspect?: Aspect;
    templateId: TemplateId;
    brand: Brand;
  }
): Deck {
  const tpl = getTemplate(opts.templateId);
  const now = Date.now();
  const aspect =
    opts.aspect && isAspectSupported(opts.platform, opts.aspect)
      ? opts.aspect
      : getDefaultAspect(opts.platform);
  return {
    id: uid(),
    title,
    platform: opts.platform,
    aspect,
    templateId: tpl.id,
    paletteId: tpl.defaultPaletteId,
    palette: getPalette(tpl.defaultPaletteId),
    fontPairId: tpl.defaultFontPairId,
    brand: { ...opts.brand },
    slides,
    createdAt: now,
    updatedAt: now,
  };
}
