import {
  DEFAULT_BRAND,
  getDefaultAspect,
  getPalette,
  isAspectSupported,
  type Aspect,
  type Brand,
  type Deck,
  type Platform,
  type Slide,
  type TemplateId,
} from "./deck";

export type TemplateDef = {
  id: TemplateId;
  name: string;
  description: string;
  blurb: string;
  defaultPaletteId: string;
  defaultFontPairId: string;
  coverHasImage: boolean;
};

export const TEMPLATES: TemplateDef[] = [
  {
    id: "bold",
    name: "Bold Statement",
    description: "Huge type and loud highlights. Built for text-first posts.",
    blurb: "Dark, high-contrast typography",
    defaultPaletteId: "midnight",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "editorial",
    name: "Editorial",
    description: "Serif headlines with full-bleed photo covers.",
    blurb: "Magazine-style storytelling",
    defaultPaletteId: "cream",
    defaultFontPairId: "editorial",
    coverHasImage: true,
  },
  {
    id: "listicle",
    name: "Listicle",
    description: "Chunky numbered cards for tips, tools and frameworks.",
    blurb: "Fun, structured and scannable",
    defaultPaletteId: "forest",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "minimal",
    name: "Minimal Card",
    description: "Clean, framed and professional. Great for B2B and consultants.",
    blurb: "Quiet, confident and crisp",
    defaultPaletteId: "paper",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "aurora",
    name: "Aurora",
    description: "Glowing gradients and oversized type for bold, modern brands.",
    blurb: "Glowing gradients, modern tech",
    defaultPaletteId: "aurora",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "brutalist",
    name: "Brutalist",
    description: "Thick borders, hard shadows and sticker energy. Impossible to ignore.",
    blurb: "Loud borders, sticker energy",
    defaultPaletteId: "pop",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "overlay",
    name: "Photo Overlay",
    description: "Full-bleed photography with crisp white type on top.",
    blurb: "Full-bleed photos, bold captions",
    defaultPaletteId: "midnight",
    defaultFontPairId: "statement",
    coverHasImage: true,
  },
];

export function getTemplate(id: TemplateId): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

const SAMPLE_COVER_IMG = "/sample-cover.svg";
const SAMPLE_PHOTO_IMG = "/sample-photo.svg";

export function buildSampleSlides(templateId: TemplateId): Slide[] {
  const coverImage = getTemplate(templateId).coverHasImage
    ? {
        src: SAMPLE_COVER_IMG,
        alt: "Warm abstract landscape artwork",
        credit: "Sample artwork",
      }
    : null;

  return [
    {
      id: "sample-cover",
      layout: "cover",
      kicker: "Content playbook",
      headline: "5 ways to stop *overthinking* your content",
      body: "A simple system to go from blank page to published post — without second-guessing every slide.",
      image: coverImage,
    },
    {
      id: "sample-text",
      layout: "text",
      kicker: "01 — The shift",
      headline: "Publish before you feel *ready*",
      body: "Your first draft is for you. Your published post is for your audience. The gap between them is where most creators get stuck.",
    },
    {
      id: "sample-list",
      layout: "list",
      kicker: "02 — The routine",
      headline: "The 30-minute carousel routine",
      bullets: [
        "Write the hook before anything else",
        "One idea per slide — no more",
        "Use a template so design is solved",
        "End with a clear next step",
        "Ship it, then read the replies",
      ],
    },
    {
      id: "sample-quote",
      layout: "quote",
      kicker: "03 — Remember",
      headline: "Done and posted beats *perfect* and pending.",
      quoteAuthor: "Every creator who ships weekly",
    },
    {
      id: "sample-image",
      layout: "image",
      kicker: "04 — Visuals",
      headline: "Show, don't just tell",
      body: "Pair one strong photo with a short caption. Your audience remembers what they see.",
      image: {
        src: SAMPLE_PHOTO_IMG,
        alt: "Bright abstract studio artwork",
        credit: "Sample artwork",
      },
    },
    {
      id: "sample-cta",
      layout: "cta",
      kicker: "Your turn",
      headline: "Save this and try it on your *next post*",
      body: "Follow for more practical content systems built for busy creators.",
    },
  ];
}

export function buildSampleDeck(
  templateId: TemplateId = "bold",
  platform: Platform = "instagram",
  brand: Brand = DEFAULT_BRAND,
  aspect?: Aspect
): Deck {
  const tpl = getTemplate(templateId);
  const paletteId = tpl.defaultPaletteId;
  const now = Date.now();
  const id = `sample-${templateId}-${now.toString(36)}`;
  const resolvedAspect =
    aspect && isAspectSupported(platform, aspect)
      ? aspect
      : getDefaultAspect(platform);
  return {
    id,
    title: "5 ways to stop overthinking your content",
    platform,
    aspect: resolvedAspect,
    templateId,
    paletteId,
    palette: getPalette(paletteId),
    fontPairId: tpl.defaultFontPairId,
    brand: { ...brand },
    slides: buildSampleSlides(templateId),
    createdAt: now,
    updatedAt: now,
  };
}
