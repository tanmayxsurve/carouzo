# Carousel

An AI carousel maker for **Instagram** and **LinkedIn**. Describe an idea (or paste something you wrote), and Carousel drafts the slides, writes the copy and lays them out on a real template. Then edit anything on the canvas and export PNGs or a PDF.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Zustand, Google Gemini and Unsplash.

## What's included

- **AI generation** — topic or pasted text → structured carousel (cover, text, list, image, quote, CTA slides) via Gemini with a strict JSON schema and Zod validation.
- **7 templates** — Bold Statement, Editorial, Listicle, Minimal Card, Aurora, Brutalist and Photo Overlay — each with cover, text, list, image, quote and CTA layouts, in 4:5 (1080×1350) and 1:1 (1080×1080).
- **8 palettes + custom colours + 4 font pairs** — switching template applies its defaults; every slide follows token changes instantly.
- **Light and dark mode** — app-wide theme toggle on the landing page, generate screen and editor. Defaults to your system preference, remembers your choice in `localStorage`, and avoids a flash on load.
- **Visual editor** — slide thumbnails (add, duplicate, delete, reorder), click-to-edit text right on the canvas, `*asterisks*` for accent highlights, layout switching, bullet editing.
- **Brand kit** — name, handle and logo applied to every slide and remembered for new carousels.
- **Images** — uploads (resized/compressed in the browser) and stock photo search via Unsplash, with credit links.
- **Export** — full-resolution PNGs zipped (for Instagram) or a single PDF document (for LinkedIn), rendered entirely in the browser.
- **Preview mode**, **undo/redo** (with typing coalescing) and **autosave** to `localStorage`.
- **Landing page**, generate screen and a responsive editor (side panel becomes a drawer on narrow windows).

Saved carousels live in the browser's `localStorage` — there is no account system or database yet (see "Next steps").

## Getting started

```bash
npm install
cp .env.example .env.local   # optional — see below
npm run dev
```

Open http://localhost:3000. The app works without any keys: use **"Or start from a sample deck"** on `/editor` to explore the editor, inline editing and export.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | For AI generation | Google AI Studio key (`https://aistudio.google.com/apikey`). Server-side only. |
| `GEMINI_MODEL` | No | Override the model (default `gemini-3.5-flash-lite`). |
| `UNSPLASH_ACCESS_KEY` | For stock photo search | Unsplash developer Access Key (`https://unsplash.com/developers`). Uploads work without it. |

Without `GEMINI_API_KEY` the generate endpoint returns a friendly "not configured" message. Without `UNSPLASH_ACCESS_KEY` the stock search shows a hint and uploads still work.

## How it works

```
app/
  globals.css                  Tailwind v4 semantic app tokens for light + dark themes
  layout.tsx                   Fonts + pre-paint theme bootstrap script
  page.tsx                     Landing page
  editor/page.tsx              Generate screen (topic / paste text)
  editor/[id]/page.tsx         Editor for a saved deck
  api/generate/route.ts        Gemini copy generation + stock image matching
  api/images/search/route.ts   Unsplash search proxy
components/
  landing/Landing.tsx          Marketing page with live slide previews
  editor/                      Editor shell, slide list, canvas stage, inspector,
                               image picker, preview modal, generate form
  slides/SlideCanvas.tsx       Dispatches to a template renderer at fixed canvas size
  slides/templates/            Bold, Editorial, Listicle, Minimal, Aurora, Brutalist, Overlay
  slides/shared.tsx            Editable text, highlight parsing, image slots, brand mark
  ThemeToggle.tsx              Light/dark switch persisted to localStorage
lib/
  deck.ts                      Types, layouts, palettes, fonts, deck mutations
  templates.ts                 Template registry + sample deck
  store.ts                     Zustand store persisted to localStorage (undo/redo)
  generation.ts                Request/response schemas, AI output normalisation
  images.ts                    Unsplash helpers
  export.ts                    Offscreen PNG capture (modern-screenshot), JSZip, jsPDF
```

Key design choices:

- **Slides are HTML/CSS, not images.** The LLM returns structured slide JSON; templates render it with fixed pixel dimensions 1080px wide, scaled in the editor with `transform: scale()`. Text stays crisp and editable, and exports are deterministic.
- **Inline editing** uses `contentEditable` fields that round-trip to `*highlight*` markup, so previews/exports show coloured spans while editing stays WYSIWYG.
- **Export** mounts each slide offscreen at full resolution, waits for fonts and images, captures a PNG with `modern-screenshot` (CORS-enabled for stock photos), then zips the PNGs or embeds them into a jsPDF document (one page per slide).
- **AI output is normalised** before it reaches the editor: first slide is forced to `cover`, last to `cta`, stray middle covers/CTAs become `text`, bullets are cleaned and padded, and stock photos are attached to image slides (and Editorial/Photo Overlay covers).
- **UI theming** uses CSS custom properties exposed to Tailwind v4 (`bg-app-panel`, `text-app-muted`, …) with a `.dark` class on `<html>`. Slide canvases keep their own palettes so exported posts look identical in either mode.

## Scripts

```bash
npm run dev      # dev server (Turbopack)
npm run build    # production build
npm run start    # run the production build
npm run lint     # ESLint
```

## Next steps (planned phases)

1. **Auth + database** — Neon Postgres (or Supabase) for saved projects and brand kits, replacing `localStorage`, plus login and per-user limits.
2. **Billing** — Dodo Payments (or Stripe) with a free tier of a few carousels per month and a Pro plan.
3. **More inputs** — URL → carousel (article extraction) and PDF → carousel.
4. **More templates** and AI-generated images as an optional image source.
5. **Growth** — free client-side SEO tools (image splitter, resizers, post formatter) and template landing pages.
