export const PLATFORM_IDS = [
  "instagram",
  "tiktok",
  "linkedin",
  "facebook",
  "threads",
  "pinterest",
] as const;

export type Platform = (typeof PLATFORM_IDS)[number];

export const ASPECT_IDS = ["4:5", "1:1", "9:16", "2:3"] as const;

export type Aspect = (typeof ASPECT_IDS)[number];

export type SlideLayout = "cover" | "text" | "image" | "quote" | "list" | "cta";

export type SlideImage = {
  src: string;
  alt?: string;
  credit?: string;
  creditUrl?: string;
};

export type Slide = {
  id: string;
  layout: SlideLayout;
  kicker?: string;
  headline: string;
  body?: string;
  bullets?: string[];
  quoteAuthor?: string;
  image?: SlideImage | null;
  /** Optional data/metric pairs used by data templates (big-numbers,
   *  stat-cards, survey-report). Falls back to the template's defaults. */
  stats?: SlideStat[] | null;
};

export type SlideStat = {
  label: string;
  value: string;
};

export type Palette = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
};

export type Brand = {
  name: string;
  handle: string;
  logo?: string;
};

export const TEMPLATE_IDS = [
  // Listicle / tips
  "tips-checklist",
  "tips-numbered",
  "tips-toolbox",
  "tips-mistakes",
  "tips-quick",
  // How-to / step-by-step
  "howto-steps",
  "howto-playbook",
  "howto-checklist",
  "howto-framework",
  // Story / personal journey
  "story-founder",
  "story-timeline",
  "story-notebook",
  // Myths vs facts / comparison
  "myth-fact",
  "versus",
  "before-after",
  // Case study / results
  "case-study-report",
  "case-results",
  "build-in-public",
  // Product / feature showcase
  "product-launch",
  "product-features",
  "product-offer",
  // Data / stats
  "big-numbers",
  "stat-cards",
  "survey-report",
  // Educational explainer
  "explainer",
  "deep-dive",
  // Quote / thought leadership
  "quote-spotlight",
  "hot-take",
  // Lead magnet / CTA
  "lead-magnet",
  "newsletter-push",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type Deck = {
  id: string;
  title: string;
  platform: Platform;
  aspect: Aspect;
  templateId: TemplateId;
  paletteId: string;
  palette: Palette;
  fontPairId: string;
  brand: Brand;
  slides: Slide[];
  /** Optional per-deck typography overrides. Older decks omit these. */
  textSize?: TextSize;
  textAlign?: TextAlign;
  createdAt: number;
  updatedAt: number;
  /** Opt-in public share link (/c/<id>). Defaults to private. */
  is_public?: boolean;
};

export const DIMENSIONS: Record<Aspect, { w: number; h: number }> = {
  "4:5": { w: 1080, h: 1350 },
  "1:1": { w: 1080, h: 1080 },
  "9:16": { w: 1080, h: 1920 },
  "2:3": { w: 1080, h: 1620 },
};

export type PlatformFormat = {
  aspect: Aspect;
  format: string;
};

export type PlatformInfo = {
  id: Platform;
  label: string;
  exportLabel: string;
  exportKind: "png" | "pdf";
  hint: string;
  defaultAspect: Aspect;
  formats: PlatformFormat[];
};

export const PLATFORMS: PlatformInfo[] = [
  {
    id: "instagram",
    label: "Instagram",
    exportLabel: "PNG images",
    exportKind: "png",
    hint: "Export slides as PNGs and upload them as a feed carousel or Story.",
    defaultAspect: "4:5",
    formats: [
      { aspect: "4:5", format: "Feed" },
      { aspect: "1:1", format: "Feed" },
      { aspect: "9:16", format: "Stories" },
    ],
  },
  {
    id: "tiktok",
    label: "TikTok",
    exportLabel: "PNG images",
    exportKind: "png",
    hint: "Export vertical PNGs and upload them as a TikTok photo carousel.",
    defaultAspect: "9:16",
    formats: [{ aspect: "9:16", format: "Feed" }],
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    exportLabel: "PDF document",
    exportKind: "pdf",
    hint: "Upload the PDF as a document post on LinkedIn.",
    defaultAspect: "4:5",
    formats: [
      { aspect: "4:5", format: "Feed" },
      { aspect: "1:1", format: "Feed" },
    ],
  },
  {
    id: "facebook",
    label: "Facebook",
    exportLabel: "PNG images",
    exportKind: "png",
    hint: "Export slides as PNGs and upload them as a Facebook carousel.",
    defaultAspect: "4:5",
    formats: [
      { aspect: "4:5", format: "Feed" },
      { aspect: "1:1", format: "Feed" },
    ],
  },
  {
    id: "threads",
    label: "Threads",
    exportLabel: "PNG images",
    exportKind: "png",
    hint: "Export slides as PNGs and upload them as a Threads carousel.",
    defaultAspect: "4:5",
    formats: [{ aspect: "4:5", format: "Feed" }],
  },
  {
    id: "pinterest",
    label: "Pinterest",
    exportLabel: "PNG images",
    exportKind: "png",
    hint: "Export slides as PNGs and upload them as a Pinterest Pin.",
    defaultAspect: "2:3",
    formats: [{ aspect: "2:3", format: "Pin" }],
  },
];

export const ASPECTS: { id: Aspect; label: string; hint: string }[] = [
  { id: "4:5", label: "4:5", hint: "Portrait · 1080 × 1350" },
  { id: "1:1", label: "1:1", hint: "Square · 1080 × 1080" },
  { id: "9:16", label: "9:16", hint: "Vertical · 1080 × 1920" },
  { id: "2:3", label: "2:3", hint: "Tall portrait · 1080 × 1620" },
];

export const LAYOUTS: {
  id: SlideLayout;
  label: string;
  hint: string;
}[] = [
  { id: "cover", label: "Cover", hint: "Hook slide that stops the scroll" },
  { id: "text", label: "Text", hint: "One idea per slide" },
  { id: "list", label: "List", hint: "Numbered tips or steps" },
  { id: "image", label: "Image", hint: "Photo with a short caption" },
  { id: "quote", label: "Quote", hint: "A line worth screenshotting" },
  { id: "cta", label: "CTA", hint: "Tell people what to do next" },
];

export const PALETTES: { id: string; name: string; palette: Palette }[] = [
  {
    id: "midnight",
    name: "Midnight",
    palette: {
      bg: "#0E1014",
      surface: "#1B1F27",
      text: "#F7F5EF",
      muted: "#A3A9B5",
      accent: "#D7FF3F",
      accentText: "#0E1014",
    },
  },
  {
    id: "paper",
    name: "Paper",
    palette: {
      bg: "#FFFFFF",
      surface: "#F1F0EC",
      text: "#121212",
      muted: "#6A6A6A",
      accent: "#2C5BFF",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "cream",
    name: "Cream",
    palette: {
      bg: "#F5EFE3",
      surface: "#EAE0CE",
      text: "#211C15",
      muted: "#6E6355",
      accent: "#E4572E",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "forest",
    name: "Forest",
    palette: {
      bg: "#0F2B23",
      surface: "#1A3D32",
      text: "#F4F1E7",
      muted: "#A2BFB2",
      accent: "#F6C453",
      accentText: "#0F2B23",
    },
  },
  {
    id: "coral",
    name: "Coral",
    palette: {
      bg: "#FF6A4D",
      surface: "#FF8A70",
      text: "#1A1412",
      muted: "#5C2A1E",
      accent: "#1A1412",
      accentText: "#FFF4EF",
    },
  },
  {
    id: "lilac",
    name: "Lilac",
    palette: {
      bg: "#ECE8FF",
      surface: "#DDD6FF",
      text: "#1B1640",
      muted: "#68618F",
      accent: "#5B3DF5",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "aurora",
    name: "Aurora",
    palette: {
      bg: "#160F2E",
      surface: "#2A1A55",
      text: "#FAF7FF",
      muted: "#B4A6DE",
      accent: "#FF8AC6",
      accentText: "#2A0F1F",
    },
  },
  {
    id: "pop",
    name: "Pop",
    palette: {
      bg: "#F4EFE2",
      surface: "#FFFFFF",
      text: "#121212",
      muted: "#5E5A50",
      accent: "#FF5C39",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "noir",
    name: "Noir",
    palette: {
      bg: "#0C0C0E",
      surface: "#1C1C22",
      text: "#F5F4F0",
      muted: "#A6A19a",
      accent: "#D6FF3F",
      accentText: "#0C0C0E",
    },
  },
  {
    id: "ocean",
    name: "Ocean",
    palette: {
      bg: "#0A1E2E",
      surface: "#123047",
      text: "#F1F7FB",
      muted: "#9FC3D8",
      accent: "#3DD6F0",
      accentText: "#062033",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    palette: {
      bg: "#FFEDE6",
      surface: "#FFD8C8",
      text: "#33140A",
      muted: "#8A4426",
      accent: "#FF5A2C",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "sage",
    name: "Sage",
    palette: {
      bg: "#E9F0E6",
      surface: "#D8E5D2",
      text: "#18201C",
      muted: "#5E6D62",
      accent: "#3E6B4F",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "plum",
    name: "Plum",
    palette: {
      bg: "#22102B",
      surface: "#3A1F46",
      text: "#FAF4FC",
      muted: "#C3AECB",
      accent: "#F77CFF",
      accentText: "#2A1031",
    },
  },
  {
    id: "blush",
    name: "Blush",
    palette: {
      bg: "#F7ECEF",
      surface: "#EDD9DF",
      text: "#381B24",
      muted: "#8C6470",
      accent: "#E75480",
      accentText: "#FFFFFF",
    },
  },
  {
    id: "chrome",
    name: "Chrome",
    palette: {
      bg: "#0711E1",
      surface: "#1B29F5",
      text: "#FFFFFF",
      muted: "#C9CEFF",
      accent: "#FFD21E",
      accentText: "#0A0F8A",
    },
  },
  {
    id: "sand",
    name: "Sand",
    palette: {
      bg: "#EFE7D8",
      surface: "#E0D2B8",
      text: "#2B2317",
      muted: "#78664B",
      accent: "#C2410C",
      accentText: "#FFFFFF",
    },
  },
];

export const PALETTE_KEYS: (keyof Palette)[] = [
  "bg",
  "surface",
  "text",
  "muted",
  "accent",
  "accentText",
];

export const FONT_STACKS: Record<string, string> = {
  jakarta: "var(--font-jakarta), 'Helvetica Neue', Arial, sans-serif",
  inter: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif",
  playfair: "var(--font-playfair), Georgia, 'Times New Roman', serif",
  grotesk: "var(--font-grotesk), 'Helvetica Neue', Arial, sans-serif",
  oswald: "var(--font-oswald), 'Arial Narrow', sans-serif",
  anton: "var(--font-anton), Impact, sans-serif",
  poppins: "var(--font-poppins), 'Helvetica Neue', Arial, sans-serif",
  dmSerif: "var(--font-dm-serif), Georgia, 'Times New Roman', serif",
  mono: "var(--font-mono), ui-monospace, 'SFMono-Regular', Menlo, monospace",
  caveat: "var(--font-caveat), 'Comic Sans MS', cursive",
};

export const FONT_PAIRS: {
  id: string;
  name: string;
  heading: keyof typeof FONT_STACKS;
  body: keyof typeof FONT_STACKS;
}[] = [
  { id: "modern", name: "Modern", heading: "jakarta", body: "inter" },
  { id: "editorial", name: "Editorial", heading: "playfair", body: "inter" },
  { id: "tech", name: "Tech", heading: "grotesk", body: "inter" },
  { id: "statement", name: "Statement", heading: "playfair", body: "jakarta" },
  { id: "geometric", name: "Geometric", heading: "poppins", body: "inter" },
  { id: "condensed", name: "Condensed", heading: "oswald", body: "inter" },
  { id: "display", name: "Display", heading: "anton", body: "inter" },
  { id: "luxe", name: "Luxe", heading: "dmSerif", body: "jakarta" },
  { id: "mono", name: "Mono", heading: "mono", body: "inter" },
  { id: "handwritten", name: "Handwritten", heading: "caveat", body: "jakarta" },
];

export type TextSize = "sm" | "md" | "lg";
export type TextAlign = "left" | "center" | "right";

export const TEXT_SIZES: { id: TextSize; label: string; scale: number }[] = [
  { id: "sm", label: "Small", scale: 0.9 },
  { id: "md", label: "Medium", scale: 1 },
  { id: "lg", label: "Large", scale: 1.12 },
];

export function getTextScale(textSize?: TextSize): number {
  return TEXT_SIZES.find((t) => t.id === textSize)?.scale ?? 1;
}

export function getFonts(fontPairId: string): { heading: string; body: string } {
  const pair = FONT_PAIRS.find((p) => p.id === fontPairId) ?? FONT_PAIRS[0];
  return {
    heading: FONT_STACKS[pair.heading],
    body: FONT_STACKS[pair.body],
  };
}

export function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

export function getDimensions(aspect: Aspect): { w: number; h: number } {
  return DIMENSIONS[aspect] ?? DIMENSIONS["4:5"];
}

export function getPlatform(id: Platform): PlatformInfo {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0];
}

export function getPlatformFormats(platform: Platform): PlatformFormat[] {
  return getPlatform(platform).formats;
}

export function getDefaultAspect(platform: Platform): Aspect {
  return getPlatform(platform).defaultAspect;
}

export function isAspectSupported(platform: Platform, aspect: Aspect): boolean {
  return getPlatform(platform).formats.some((f) => f.aspect === aspect);
}

export function getFormatFor(
  platform: Platform,
  aspect: Aspect
): PlatformFormat | undefined {
  return getPlatform(platform).formats.find((f) => f.aspect === aspect);
}

export function getFormatLabel(platform: Platform, aspect: Aspect): string {
  return getFormatFor(platform, aspect)?.format ?? "Post";
}

export function getAspectHint(aspect: Aspect): string {
  return ASPECTS.find((a) => a.id === aspect)?.hint ?? "";
}

export function getPalette(id: string): Palette {
  return { ...(PALETTES.find((p) => p.id === id)?.palette ?? PALETTES[0].palette) };
}

export const DEFAULT_BRAND: Brand = {
  name: "Your Name",
  handle: "@yourhandle",
};

export function emptySlide(layout: SlideLayout = "text"): Slide {
  switch (layout) {
    case "cover":
      return {
        id: uid(),
        layout,
        kicker: "New carousel",
        headline: "Your *big idea* goes here",
        body: "Add a short promise that makes people want to swipe.",
      };
    case "list":
      return {
        id: uid(),
        layout,
        kicker: "The list",
        headline: "A headline for your list",
        bullets: ["First point", "Second point", "Third point"],
      };
    case "quote":
      return {
        id: uid(),
        layout,
        headline: "A line worth *screenshotting*.",
        quoteAuthor: "Your Name",
      };
    case "image":
      return {
        id: uid(),
        layout,
        kicker: "Visual break",
        headline: "A caption that adds context",
        body: "Keep it short and let the image do the talking.",
        image: null,
      };
    case "cta":
      return {
        id: uid(),
        layout,
        kicker: "One last thing",
        headline: "Follow for more *like this*",
        body: "Save this post so you can come back to it later.",
      };
    default:
      return {
        id: uid(),
        layout,
        kicker: "Key idea",
        headline: "A clear, *punchy* headline",
        body: "Explain the idea in one or two short sentences.",
      };
  }
}

/** Mutations that return a new Deck (used with the store's mutate). */

export function patchSlide(
  deck: Deck,
  slideId: string,
  patch: Partial<Slide>
): Deck {
  return {
    ...deck,
    slides: deck.slides.map((s) => (s.id === slideId ? { ...s, ...patch } : s)),
  };
}

export function addSlide(deck: Deck, layout: SlideLayout = "text", afterId?: string): { deck: Deck; slideId: string } {
  const slide = emptySlide(layout);
  const slides = [...deck.slides];
  const idx = afterId ? slides.findIndex((s) => s.id === afterId) : -1;
  if (idx >= 0) slides.splice(idx + 1, 0, slide);
  else slides.push(slide);
  return { deck: { ...deck, slides }, slideId: slide.id };
}

export function duplicateSlide(deck: Deck, slideId: string): { deck: Deck; slideId: string } {
  const idx = deck.slides.findIndex((s) => s.id === slideId);
  if (idx < 0) return { deck, slideId };
  const copy: Slide = {
    ...structuredClone(deck.slides[idx]),
    id: uid(),
  };
  const slides = [...deck.slides];
  slides.splice(idx + 1, 0, copy);
  return { deck: { ...deck, slides }, slideId: copy.id };
}

export function removeSlide(deck: Deck, slideId: string): { deck: Deck; nextIndex: number } {
  if (deck.slides.length <= 1) return { deck, nextIndex: 0 };
  const idx = deck.slides.findIndex((s) => s.id === slideId);
  const slides = deck.slides.filter((s) => s.id !== slideId);
  return {
    deck: { ...deck, slides },
    nextIndex: Math.max(0, Math.min(idx, slides.length - 1)),
  };
}

export function moveSlide(deck: Deck, slideId: string, dir: -1 | 1): Deck {
  const idx = deck.slides.findIndex((s) => s.id === slideId);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= deck.slides.length) return deck;
  const slides = [...deck.slides];
  [slides[idx], slides[target]] = [slides[target], slides[idx]];
  return { ...deck, slides };
}

// ---------------------------------------------------------------------------
// Highlight markup helpers
// ---------------------------------------------------------------------------

export type Segment = { text: string; hl: boolean };

/** Splits "hello *world*" into highlighted segments. */
export function parseSegments(text: string | undefined): Segment[] {
  if (!text) return [];
  const out: Segment[] = [];
  const re = /\*([^*\n]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), hl: false });
    out.push({ text: m[1], hl: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), hl: false });
  return out;
}

export function stripMarkers(text: string | undefined): string {
  return (text ?? "").replace(/\*/g, "");
}
