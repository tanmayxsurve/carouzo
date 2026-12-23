import {
  DEFAULT_BRAND,
  TEMPLATE_IDS,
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

export type TemplateCategoryId =
  | "listicle"
  | "howto"
  | "story"
  | "comparison"
  | "case-study"
  | "product"
  | "data"
  | "educational"
  | "quote"
  | "cta";

export type TemplateEngine =
  | "cards"
  | "numbered"
  | "bold"
  | "compare"
  | "steps"
  | "editorial"
  | "data"
  | "quote"
  | "cta";

export type TemplateMotif =
  | "none"
  | "grid"
  | "dots"
  | "rings"
  | "stripes"
  | "blocks"
  | "glow"
  | "frame"
  | "lines"
  | "halftone";

export const TEMPLATE_CATEGORIES: {
  id: TemplateCategoryId;
  name: string;
  blurb: string;
}[] = [
  {
    id: "listicle",
    name: "Listicle / tips",
    blurb: "5 tips, mistakes and tools",
  },
  {
    id: "howto",
    name: "How-to / step-by-step",
    blurb: "Steps, checklists and frameworks",
  },
  {
    id: "story",
    name: "Story / personal journey",
    blurb: "Hook, struggle and lesson",
  },
  {
    id: "comparison",
    name: "Myths vs facts",
    blurb: "X vs Y, before and after",
  },
  {
    id: "case-study",
    name: "Case study / results",
    blurb: "Client wins and build-in-public updates",
  },
  {
    id: "product",
    name: "Product / feature showcase",
    blurb: "Launches, offers and announcements",
  },
  {
    id: "data",
    name: "Data / stats",
    blurb: "Big numbers, charts and survey results",
  },
  {
    id: "educational",
    name: "Educational explainer",
    blurb: "One concept broken into slides",
  },
  {
    id: "quote",
    name: "Quote / thought leadership",
    blurb: "Bold opinions and quotes",
  },
  {
    id: "cta",
    name: "Lead magnet / CTA",
    blurb: "Comment, subscribe and convert",
  },
];

export type TemplateDef = {
  id: TemplateId;
  name: string;
  category: TemplateCategoryId;
  engine: TemplateEngine;
  motif: TemplateMotif;
  description: string;
  blurb: string;
  defaultPaletteId: string;
  defaultFontPairId: string;
  coverHasImage: boolean;
};

export const TEMPLATES: TemplateDef[] = [
  // ---------------------------------------------------------------- Listicle / tips (5)
  {
    id: "tips-checklist",
    name: "Checklist Tips",
    category: "listicle",
    engine: "cards",
    motif: "grid",
    description: "Bright checklists and quick takeaways for tips that are easy to save.",
    blurb: "Clean cards, checks and quick wins",
    defaultPaletteId: "paper",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "tips-numbered",
    name: "Numbered Stack",
    category: "listicle",
    engine: "numbered",
    motif: "lines",
    description: "Oversized numerals and editorial rules for numbered tips and tools.",
    blurb: "Big numbers with magazine rhythm",
    defaultPaletteId: "cream",
    defaultFontPairId: "editorial",
    coverHasImage: false,
  },
  {
    id: "tips-toolbox",
    name: "Creator Toolbox",
    category: "listicle",
    engine: "bold",
    motif: "dots",
    description: "Dark, punchy tool cards for stacks, resources and favorite apps.",
    blurb: "Dark high-contrast tool lists",
    defaultPaletteId: "midnight",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "tips-mistakes",
    name: "Mistake Fix",
    category: "listicle",
    engine: "compare",
    motif: "stripes",
    description: "Warning-style slides that call out common mistakes and how to fix them.",
    blurb: "Call out pitfalls and quick fixes",
    defaultPaletteId: "pop",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "tips-quick",
    name: "Quick Tips",
    category: "listicle",
    engine: "cards",
    motif: "rings",
    description: "Clean, scannable cards for fast tips and bite-sized advice.",
    blurb: "Fast, scannable tip cards",
    defaultPaletteId: "forest",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },

  // ---------------------------------------------------------- How-to / step-by-step (4)
  {
    id: "howto-steps",
    name: "Step Cards",
    category: "howto",
    engine: "steps",
    motif: "grid",
    description: "Connected numbered steps that walk readers through one clear path.",
    blurb: "Numbered steps with a clear path",
    defaultPaletteId: "lilac",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "howto-playbook",
    name: "Playbook",
    category: "howto",
    engine: "numbered",
    motif: "frame",
    description: "Blueprint-style manual for repeatable frameworks and SOPs.",
    blurb: "Manual-style frameworks and SOPs",
    defaultPaletteId: "midnight",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "howto-checklist",
    name: "Action Checklist",
    category: "howto",
    engine: "steps",
    motif: "blocks",
    description: "Tick-box flow that turns a how-to into immediate action.",
    blurb: "Checklist flow that drives action",
    defaultPaletteId: "paper",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "howto-framework",
    name: "Framework Grid",
    category: "howto",
    engine: "cards",
    motif: "lines",
    description: "Structured card grid for systems, models and step-by-step methods.",
    blurb: "Structured grid for systems",
    defaultPaletteId: "cream",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },

  // ------------------------------------------------------- Story / personal journey (3)
  {
    id: "story-founder",
    name: "Founder Story",
    category: "story",
    engine: "editorial",
    motif: "none",
    description: "Warm editorial storytelling with full-bleed photo covers.",
    blurb: "Magazine-style personal stories",
    defaultPaletteId: "cream",
    defaultFontPairId: "editorial",
    coverHasImage: true,
  },
  {
    id: "story-timeline",
    name: "Journey Timeline",
    category: "story",
    engine: "numbered",
    motif: "glow",
    description: "Before, turning point and lesson — a journey laid out as a timeline.",
    blurb: "Before, turning point, lesson",
    defaultPaletteId: "aurora",
    defaultFontPairId: "statement",
    coverHasImage: false,
  },
  {
    id: "story-notebook",
    name: "Journey Notes",
    category: "story",
    engine: "editorial",
    motif: "lines",
    description: "Candid, diary-like personal slides with quiet confidence.",
    blurb: "Candid diary-style reflections",
    defaultPaletteId: "paper",
    defaultFontPairId: "statement",
    coverHasImage: false,
  },

  // -------------------------------------------------- Myths vs facts / comparison (3)
  {
    id: "myth-fact",
    name: "Myth vs Fact",
    category: "comparison",
    engine: "compare",
    motif: "blocks",
    description: "A red-pen-versus-truth layout that corrects the record slide by slide.",
    blurb: "Correct the record, myth by myth",
    defaultPaletteId: "paper",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "versus",
    name: "Versus",
    category: "comparison",
    engine: "compare",
    motif: "stripes",
    description: "Head-to-head X vs Y comparison with bold contrast and clear verdicts.",
    blurb: "Head-to-head X vs Y",
    defaultPaletteId: "midnight",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "before-after",
    name: "Before / After",
    category: "comparison",
    engine: "compare",
    motif: "rings",
    description: "Show the shift with side-by-side proof and a clear transformation.",
    blurb: "Side-by-side transformation proof",
    defaultPaletteId: "coral",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },

  // ------------------------------------------------------ Case study / results (3)
  {
    id: "case-study-report",
    name: "Case Study",
    category: "case-study",
    engine: "editorial",
    motif: "frame",
    description: "Client story laid out like a polished report, from challenge to result.",
    blurb: "Client story laid out like a report",
    defaultPaletteId: "paper",
    defaultFontPairId: "editorial",
    coverHasImage: true,
  },
  {
    id: "case-results",
    name: "Results Board",
    category: "case-study",
    engine: "data",
    motif: "grid",
    description: "Big metrics and outcome cards that make results impossible to miss.",
    blurb: "Big outcome metrics and proof",
    defaultPaletteId: "forest",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "build-in-public",
    name: "Build in Public",
    category: "case-study",
    engine: "data",
    motif: "dots",
    description: "Transparent progress updates and numbers for build-in-public posts.",
    blurb: "Transparent progress and numbers",
    defaultPaletteId: "midnight",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },

  // ------------------------------------------------ Product / feature showcase (3)
  {
    id: "product-launch",
    name: "Launch Day",
    category: "product",
    engine: "bold",
    motif: "glow",
    description: "High-energy hero slides for launches, drops and new releases.",
    blurb: "High-energy launch announcements",
    defaultPaletteId: "aurora",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "product-features",
    name: "Feature Focus",
    category: "product",
    engine: "cards",
    motif: "blocks",
    description: "Feature cards with clean benefit copy and room for screenshots.",
    blurb: "Clean feature and benefit cards",
    defaultPaletteId: "paper",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "product-offer",
    name: "Offer Board",
    category: "product",
    engine: "cta",
    motif: "stripes",
    description: "Promo, bundle and price callouts with a strong conversion finish.",
    blurb: "Promo, bundle and offer callouts",
    defaultPaletteId: "pop",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },

  // ----------------------------------------------------------- Data / stats (3)
  {
    id: "big-numbers",
    name: "Big Numbers",
    category: "data",
    engine: "data",
    motif: "none",
    description: "Oversized statistics that stop the scroll and make the point fast.",
    blurb: "Oversized stats that stop the scroll",
    defaultPaletteId: "midnight",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "stat-cards",
    name: "Stat Cards",
    category: "data",
    engine: "data",
    motif: "grid",
    description: "Dashboard-style metric cards for reports, benchmarks and KPIs.",
    blurb: "Dashboard-style metric cards",
    defaultPaletteId: "paper",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },
  {
    id: "survey-report",
    name: "Survey Report",
    category: "data",
    engine: "data",
    motif: "frame",
    description: "Simple charts and survey highlights with an editorial report feel.",
    blurb: "Charts and survey highlights",
    defaultPaletteId: "cream",
    defaultFontPairId: "editorial",
    coverHasImage: false,
  },

  // ----------------------------------------------------- Educational explainer (2)
  {
    id: "explainer",
    name: "Explainer",
    category: "educational",
    engine: "cards",
    motif: "dots",
    description: "One concept, clearly broken down into friendly visual slides.",
    blurb: "One concept, clearly explained",
    defaultPaletteId: "lilac",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "deep-dive",
    name: "Deep Dive",
    category: "educational",
    engine: "editorial",
    motif: "grid",
    description: "Textbook-style breakdown with depth, structure and authority.",
    blurb: "Textbook-style deep breakdown",
    defaultPaletteId: "cream",
    defaultFontPairId: "editorial",
    coverHasImage: false,
  },

  // ---------------------------------------------- Quote / thought leadership (2)
  {
    id: "quote-spotlight",
    name: "Quote Spotlight",
    category: "quote",
    engine: "quote",
    motif: "glow",
    description: "Oversized quotes and bold lines worth screenshotting and saving.",
    blurb: "Oversized quotes worth saving",
    defaultPaletteId: "midnight",
    defaultFontPairId: "statement",
    coverHasImage: false,
  },
  {
    id: "hot-take",
    name: "Hot Take",
    category: "quote",
    engine: "quote",
    motif: "blocks",
    description: "Bold opinions and spicy takes designed to spark replies.",
    blurb: "Bold opinions that spark replies",
    defaultPaletteId: "pop",
    defaultFontPairId: "tech",
    coverHasImage: false,
  },

  // ----------------------------------------------------- Lead magnet / CTA (2)
  {
    id: "lead-magnet",
    name: "Lead Magnet",
    category: "cta",
    engine: "cta",
    motif: "rings",
    description: "Comment-to-get offers and free guides with a crystal-clear next step.",
    blurb: "Comment-to-get offer and guide",
    defaultPaletteId: "forest",
    defaultFontPairId: "modern",
    coverHasImage: false,
  },
  {
    id: "newsletter-push",
    name: "Newsletter Push",
    category: "cta",
    engine: "cta",
    motif: "grid",
    description: "Subscribe, follow and share conversion cards with a strong finish.",
    blurb: "Subscribe and follow conversion",
    defaultPaletteId: "lilac",
    defaultFontPairId: "editorial",
    coverHasImage: false,
  },
];

const LEGACY_TEMPLATE_MAP: Record<string, TemplateId> = {
  bold: "tips-checklist",
  editorial: "story-founder",
  listicle: "tips-numbered",
  minimal: "explainer",
  aurora: "product-launch",
  brutalist: "hot-take",
  overlay: "story-founder",
};

export function resolveTemplateId(value: unknown): TemplateId | null {
  if (
    typeof value === "string" &&
    (TEMPLATE_IDS as readonly string[]).includes(value)
  ) {
    return value as TemplateId;
  }
  if (typeof value === "string" && LEGACY_TEMPLATE_MAP[value]) {
    return LEGACY_TEMPLATE_MAP[value];
  }
  return null;
}

export function normalizeTemplateId(value: unknown): TemplateId {
  return resolveTemplateId(value) ?? TEMPLATES[0].id;
}

export function getTemplate(id: TemplateId): TemplateDef {
  return (
    TEMPLATES.find((t) => t.id === normalizeTemplateId(id)) ?? TEMPLATES[0]
  );
}

export function getTemplatesByCategory(
  category: TemplateCategoryId
): TemplateDef[] {
  return TEMPLATES.filter((t) => t.category === category);
}

export function getCategory(id: TemplateCategoryId) {
  return (
    TEMPLATE_CATEGORIES.find((c) => c.id === id) ?? TEMPLATE_CATEGORIES[0]
  );
}

const SAMPLE_COVER_IMG = "/sample-cover.svg";
const SAMPLE_PHOTO_IMG = "/sample-photo.svg";

type SampleSlideInput = Omit<Slide, "id">;

type CategorySample = {
  title: string;
  slides: SampleSlideInput[];
};

const CATEGORY_SAMPLES: Record<TemplateCategoryId, CategorySample> = {
  listicle: {
    title: "5 small habits that make content easier",
    slides: [
      {
        layout: "cover",
        kicker: "5 quick wins",
        headline: "5 small habits that make *content easier*",
        body: "Save this the next time you stare at a blank slide.",
      },
      {
        layout: "list",
        kicker: "The checklist",
        headline: "Five things to do *before* you post",
        bullets: [
          "Write the hook before you open the design tool",
          "Put one clear idea on every slide",
          "Use a template so layout is already solved",
          "End with one obvious next step",
          "Ship it, then reply to early comments",
        ],
      },
      {
        layout: "text",
        kicker: "Tip 03",
        headline: "Write the hook *before* the design",
        body: "Your headline does most of the work. Get it sharp first, then let the template make it look good.",
      },
      {
        layout: "image",
        kicker: "Try this",
        headline: "Batch one idea into *five slides*",
        body: "One idea, one outline, one short carousel. Repeatable beats inspiration.",
      },
      {
        layout: "cta",
        kicker: "Your turn",
        headline: "Save this list and *ship your next post*",
        body: "Follow for more practical content systems built for busy creators.",
      },
    ],
  },
  howto: {
    title: "How to turn one idea into a carousel",
    slides: [
      {
        layout: "cover",
        kicker: "Step-by-step guide",
        headline: "How to turn one idea into a *5-slide carousel*",
        body: "A simple workflow you can repeat every week without starting from scratch.",
      },
      {
        layout: "list",
        kicker: "The steps",
        headline: "Your 4-step *carousel workflow*",
        bullets: [
          "Pick one specific idea and promise",
          "Outline the hook, three points and CTA",
          "Drop the copy into a template",
          "Review, export and publish",
        ],
      },
      {
        layout: "text",
        kicker: "Step 02",
        headline: "Outline *one idea per slide*",
        body: "If a slide has two ideas, split it or cut one. Clarity keeps people swiping.",
      },
      {
        layout: "image",
        kicker: "Step 04",
        headline: "Design once, *reuse forever*",
        body: "Save your brand kit and template defaults so the next carousel takes minutes.",
      },
      {
        layout: "cta",
        kicker: "Now try it",
        headline: "Follow the steps and *publish today*",
        body: "Save this guide so it is ready the next time you need a post.",
      },
    ],
  },
  story: {
    title: "I posted daily for 30 days — here's what changed",
    slides: [
      {
        layout: "cover",
        kicker: "My story",
        headline: "I posted daily for 30 days. *Here's what changed.*",
        body: "The habit was hard. The lessons were surprisingly simple.",
      },
      {
        layout: "text",
        kicker: "The struggle",
        headline: "I was spending *hours* on every post",
        body: "Every carousel started from a blank page. I kept tweaking the design instead of shipping the idea.",
      },
      {
        layout: "image",
        kicker: "The turning point",
        headline: "I stopped designing from scratch",
        body: "One reusable template and a five-slide outline changed the whole routine.",
      },
      {
        layout: "quote",
        kicker: "The lesson",
        headline: "Consistency gets easier when *the system* gets simpler.",
        quoteAuthor: "Founder note",
      },
      {
        layout: "cta",
        kicker: "Your turn",
        headline: "Start small. *Post the thing.*",
        body: "Save this if you have been waiting for the perfect moment to begin.",
      },
    ],
  },
  comparison: {
    title: "5 content myths that hold you back",
    slides: [
      {
        layout: "cover",
        kicker: "Myth vs fact",
        headline: "5 content myths that are *holding you back*",
        body: "Swipe for the truth behind the advice you keep hearing.",
      },
      {
        layout: "text",
        kicker: "Myth 01",
        headline: "More slides always means *more value*",
        body: "Fact: one clear idea per slide beats ten crowded ones every time.",
      },
      {
        layout: "list",
        kicker: "Myth vs fact",
        headline: "What actually works",
        bullets: [
          "Myth: Post every day → Fact: Post consistently",
          "Myth: Design must be custom → Fact: Systems win",
          "Myth: Long copy sells → Fact: Clarity sells",
          "Myth: Viral is the goal → Fact: Saves and replies compound",
        ],
      },
      {
        layout: "image",
        kicker: "Before / after",
        headline: "Swap *volume* for clarity",
        body: "Same idea, fewer slides, stronger point. The message finally lands.",
      },
      {
        layout: "cta",
        kicker: "Share this",
        headline: "Which myth were you *told*?",
        body: "Tell us in the replies and pass this on to a creator who needs it.",
      },
    ],
  },
  "case-study": {
    title: "How a 15-minute workflow saved 6 hours a week",
    slides: [
      {
        layout: "cover",
        kicker: "Case study",
        headline: "How a 15-minute workflow *saved 6 hours a week*",
        body: "A simple content system for a small team with too many ideas.",
      },
      {
        layout: "text",
        kicker: "The challenge",
        headline: "Too many ideas, *no clear process*",
        body: "Every post went through five rounds of redesign. The team was busy, but publishing less.",
      },
      {
        layout: "list",
        kicker: "What we changed",
        headline: "Three moves that *moved the needle*",
        bullets: [
          "Locked one template and one five-slide structure",
          "Batched copy before touching design",
          "Set a 15-minute review limit per carousel",
        ],
      },
      {
        layout: "image",
        kicker: "The result",
        headline: "6 hours back, *every single week*",
        body: "Output stayed the same while the team got time back for strategy and replies.",
      },
      {
        layout: "cta",
        kicker: "Your turn",
        headline: "Want results like these? *Start with one system.*",
        body: "Save this breakdown and try the workflow on your next post.",
      },
    ],
  },
  product: {
    title: "Meet the faster way to launch your next carousel",
    slides: [
      {
        layout: "cover",
        kicker: "New drop",
        headline: "Meet the *faster* way to launch your next carousel",
        body: "One idea in, a designed carousel out — ready to edit and export.",
      },
      {
        layout: "text",
        kicker: "Feature 01",
        headline: "One idea in, *a full carousel out*",
        body: "AI writes the slides and fits them to a template so you can skip the blank page.",
      },
      {
        layout: "list",
        kicker: "What's inside",
        headline: "Everything you need to *publish faster*",
        bullets: [
          "30 templates across 10 categories",
          "Platform-ready sizes for every feed",
          "Inline editing right on the canvas",
          "PNG and PDF export with no watermark",
        ],
      },
      {
        layout: "image",
        kicker: "See it in action",
        headline: "From blank page to *ready-to-post*",
        body: "Pick a format, generate the copy and tweak anything in seconds.",
      },
      {
        layout: "cta",
        kicker: "Try it today",
        headline: "Your next launch starts *here*",
        body: "Open the editor and turn your idea into a carousel now.",
      },
    ],
  },
  data: {
    title: "The numbers behind great carousels",
    slides: [
      {
        layout: "cover",
        kicker: "Data report",
        headline: "The numbers behind *great carousels*",
        body: "What actually drives saves, replies and shares — in five quick slides.",
      },
      {
        layout: "text",
        kicker: "01 — The stat",
        headline: "5 slides is the *sweet spot* for saves",
        body: "Short enough to finish, long enough to teach. Keep every slide earning its place.",
      },
      {
        layout: "list",
        kicker: "What the data says",
        headline: "Four patterns worth *stealing*",
        bullets: [
          "84% of saves happen on slides 2–4",
          "Clear hooks get 2× more first-slide stops",
          "Lists outperform paragraphs for completion",
          "One CTA beats three competing asks",
        ],
      },
      {
        layout: "image",
        kicker: "Survey snapshot",
        headline: "Visual slides get *more replies*",
        body: "A single strong image gives readers a pause — and pauses turn into comments.",
      },
      {
        layout: "cta",
        kicker: "Save the report",
        headline: "Keep these numbers *handy*",
        body: "Save this post and revisit it before you plan your next carousel.",
      },
    ],
  },
  educational: {
    title: "How carousels actually work, in 5 slides",
    slides: [
      {
        layout: "cover",
        kicker: "Explainer",
        headline: "How carousels actually work, *in 5 slides*",
        body: "A quick mental model for making every slide earn the next swipe.",
      },
      {
        layout: "text",
        kicker: "The big idea",
        headline: "A carousel is a *visual argument*",
        body: "Each slide makes one point and gives the reader a reason to keep going.",
      },
      {
        layout: "list",
        kicker: "The parts",
        headline: "Every strong carousel has *four parts*",
        bullets: [
          "Hook: the promise in one line",
          "Context: why the reader should care",
          "Payoff: the useful idea or steps",
          "Action: what to do next",
        ],
      },
      {
        layout: "image",
        kicker: "An example",
        headline: "Hook → context → *payoff*",
        body: "Follow that rhythm and the ending feels earned instead of tacked on.",
      },
      {
        layout: "cta",
        kicker: "Quick recap",
        headline: "One idea, *one slide at a time*",
        body: "Save this explainer and use it as a checklist before you publish.",
      },
    ],
  },
  quote: {
    title: "Your best content is hiding in plain sight",
    slides: [
      {
        layout: "cover",
        kicker: "Hot take",
        headline: "Your best content is *hiding in plain sight*",
        body: "You do not need a new idea. You need a better way to ship the ones you already have.",
      },
      {
        layout: "quote",
        kicker: "Remember",
        headline: "You do not need more ideas. You need a *system* for shipping them.",
        quoteAuthor: "Founder note",
      },
      {
        layout: "text",
        kicker: "The argument",
        headline: "Perfection is just *procrastination* in a nice font",
        body: "The post you keep polishing is not getting better. It is getting older.",
      },
      {
        layout: "list",
        kicker: "Three rules",
        headline: "How to *ship more* this month",
        bullets: [
          "Set a 20-minute timer for the first draft",
          "Use a template so design is not a decision",
          "Publish before you feel completely ready",
        ],
      },
      {
        layout: "cta",
        kicker: "Agree?",
        headline: "Save this and *pass it on*",
        body: "Share it with someone who has ten drafts sitting in their notes app.",
      },
    ],
  },
  cta: {
    title: "Comment SYSTEM and I'll send you my 5-slide template",
    slides: [
      {
        layout: "cover",
        kicker: "Free guide",
        headline: "Comment *“SYSTEM”* and I'll send you my 5-slide template",
        body: "The exact structure I use to turn one idea into a ready-to-post carousel.",
      },
      {
        layout: "list",
        kicker: "What's inside",
        headline: "The *content system* I use every week",
        bullets: [
          "The 5-slide outline that keeps people swiping",
          "A hook formula for your first slide",
          "Three CTA lines that actually get replies",
          "A checklist to review before you publish",
        ],
      },
      {
        layout: "text",
        kicker: "Why it works",
        headline: "No fluff. Just a *repeatable process*",
        body: "You get the exact framework, not a 40-page ebook you will never open.",
      },
      {
        layout: "image",
        kicker: "Preview",
        headline: "A finished carousel in *under 10 minutes*",
        body: "Pick an idea, follow the template, publish. Then do it again next week.",
      },
      {
        layout: "cta",
        kicker: "One step",
        headline: "Comment *“SYSTEM”* and I'll DM the guide",
        body: "Already have it? Share this with a creator who needs it.",
      },
    ],
  },
};

export function buildSampleSlides(templateId: TemplateId): Slide[] {
  const tpl = getTemplate(templateId);
  const sample = CATEGORY_SAMPLES[tpl.category];
  const coverImage = tpl.coverHasImage
    ? {
        src: SAMPLE_COVER_IMG,
        alt: "Warm abstract landscape artwork",
        credit: "Sample artwork",
      }
    : null;

  return sample.slides.map((slide, i) => {
    const next: Slide = {
      ...slide,
      id: `sample-${templateId}-${i + 1}`,
    };
    if (slide.layout === "cover") {
      next.image = coverImage;
    }
    if (slide.layout === "image") {
      next.image = {
        src: SAMPLE_PHOTO_IMG,
        alt: "Bright abstract studio artwork",
        credit: "Sample artwork",
      };
    }
    return next;
  });
}

export function buildSampleDeck(
  templateId: TemplateId = "tips-checklist",
  platform: Platform = "instagram",
  brand: Brand = DEFAULT_BRAND,
  aspect?: Aspect
): Deck {
  const tpl = getTemplate(templateId);
  const paletteId = tpl.defaultPaletteId;
  const now = Date.now();
  const id = `sample-${tpl.id}-${now.toString(36)}`;
  const resolvedAspect =
    aspect && isAspectSupported(platform, aspect)
      ? aspect
      : getDefaultAspect(platform);
  return {
    id,
    title: CATEGORY_SAMPLES[tpl.category].title,
    platform,
    aspect: resolvedAspect,
    templateId: tpl.id,
    paletteId,
    palette: getPalette(paletteId),
    fontPairId: tpl.defaultFontPairId,
    brand: { ...brand },
    slides: buildSampleSlides(tpl.id),
    createdAt: now,
    updatedAt: now,
  };
}
