# Carouzo

An AI carousel maker for **Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest**. Describe an idea (or paste something you wrote), and Carouzo drafts the slides, writes the copy and lays them out on a real template. Then edit anything on the canvas and export PNGs or a PDF.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Zustand, Google Gemini and Unsplash. Optional accounts and cloud storage run on **Clerk + Cloudflare Workers, D1 and R2** (free plan friendly) via OpenNext.

## What's included

- **AI generation** — from a **topic**, **pasted text**, or a **blog/article link** (safely fetched & extracted server-side) → structured carousel (cover, text, list, image, quote, CTA slides) via Gemini with a strict JSON schema and Zod validation.
- **30 category-based templates** — Listicle / tips, How-to / step-by-step, Story / personal journey, Myths vs facts / comparison, Case study / results, Product / feature showcase, Data / stats, Educational explainer, Quote / thought leadership and Lead magnet / CTA — each with cover, text, list, image, quote and CTA layouts, in 4:5 (1080×1350), 1:1 (1080×1080), 9:16 (1080×1920) and 2:3 (1080×1620) with platform-specific formats for Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest.
- **16 palettes + custom colours + 10 font pairs** — switching template applies its defaults; every slide follows token changes instantly.
- **Light and dark mode** — app-wide theme toggle on the landing page, generate screen and editor. Defaults to your system preference, remembers your choice in `localStorage`, and avoids a flash on load.
- **Visual editor** — slide thumbnails (add, duplicate, delete, reorder), click-to-edit text right on the canvas, `*asterisks*` for accent highlights, layout switching, bullet editing.
- **Brand kit** — name, handle and logo applied to every slide and remembered for new carousels.
- **Images** — uploads (resized/compressed in the browser) and stock photo search via Unsplash, with credit links.
- **Export** — full-resolution PNGs zipped (for Instagram, TikTok, Facebook, Threads and Pinterest) or a single PDF document (for LinkedIn), rendered entirely in the browser.
- **Preview mode**, **undo/redo** (with typing coalescing) and **autosave** — to your account (Clerk + D1) when auth is configured, or to `localStorage` otherwise.
- **Share links** — opt-in public `/c/<id>` page for any carousel (private by default, indexed for search, with per-page OG image), driving a "make your own" loop.
- **Landing page**, generate screen and a responsive editor (side panel becomes a drawer on narrow windows).

The app runs in two modes:

- **Local mode (default, zero accounts)** — with no Clerk keys, carousels and brand kit are saved in the browser's `localStorage` and `/editor` is open to everyone. Great for local development and self-hosting without a database.
- **Cloud mode (Clerk keys configured)** — visitors sign in at `/sign-in`, carousels and brand kit are stored per user in Cloudflare D1, uploaded logos/images go to R2, and AI generation is rate-limited per user (`FREE_MONTHLY_GENERATIONS`, default 30/month). `localStorage` persistence is disabled so accounts on a shared browser never mix.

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
| `GEMINI_MODEL_FALLBACK` | No | Auto-retry model when the primary is overloaded/unavailable (default `gemini-3.5-flash`). |
| `JINA_API_KEY` | No | Optional Jina Reader key (https://jina.ai/reader) — lifts per-domain blocks for the link→carousel fallback reader. |
| `UNSPLASH_ACCESS_KEY` | For stock photo search | Unsplash developer Access Key (`https://unsplash.com/developers`). Uploads work without it. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` | For cloud mode | Clerk keys. Both must be set or the app stays in local mode. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | No | Set by `clerk init` (`/sign-in`, `/sign-up`). |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | No | Where to land after auth (recommended: `/editor`). |
| `FREE_MONTHLY_GENERATIONS` | No | AI generations per user per month in cloud mode (default `30`). |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used for the sitemap, robots and OpenGraph metadata (default `https://carouzo.workers.dev`). |
| `DODO_PAYMENTS_API_KEY` | For billing | Dodo Payments API key (Developer → API Keys). |
| `DODO_PAYMENTS_WEBHOOK_KEY` | For billing | Dodo Payments webhook secret (Developer → Webhooks). |
| `DODO_PAYMENTS_ENVIRONMENT` | No | `test_mode` or `live_mode` (default `test_mode`). |
| `DODO_MONTHLY_PRODUCT_ID` | For monthly billing | Subscription product id (`pdt_…`) — $5/month. |
| `DODO_YEARLY_PRODUCT_ID` | For yearly billing | Subscription product id (`pdt_…`) — $49/year. |
| `DODO_LIFETIME_PRODUCT_ID` | For lifetime billing | One-time payment product id (`pdt_…`) — $99. |
| `DODO_MONTHLY_PRICE_TEXT` / `DODO_YEARLY_PRICE_TEXT` / `DODO_LIFETIME_PRICE_TEXT` | No | Display prices on the pricing page (defaults `$5/month`, `$49/year`, `$99 one-time`). |
| `PRO_MONTHLY_GENERATIONS` | No | Monthly AI generation limit for Pro subscribers (default `2000`). |

Without `GEMINI_API_KEY` the generate endpoint returns a friendly "not configured" message. Without `UNSPLASH_ACCESS_KEY` the stock search shows a hint and uploads still work.

### Cloud mode (Clerk + Cloudflare Workers, D1, R2)

Everything fits on Cloudflare's free plan:

- **Workers** serves the Next.js app via `@opennextjs/cloudflare`.
- **D1** (`carouzo-db`) stores `decks`, `user_settings`, `assets` metadata, monthly `usage_counters` and billing (`subscriptions`, `billing_mappings`, `billing_sessions`) — all raw SQL via the `DB` binding.
- **R2** (`carouzo-uploads`) stores uploaded images (`UPLOADS` binding); they're served back through `/api/assets/:id` scoped to the owner.
- **Clerk** handles sign-in/up and sessions.

The D1 database `carouzo-db` (`71900bbe-82b6-431e-9a20-285bdb3a2469`) and R2 bucket `carouzo-uploads` are already provisioned and bound in `wrangler.jsonc`. One-time setup on a fresh machine:

```bash
npx wrangler login
npx -y clerk@latest init       # links your Clerk app and writes dev keys to .env.local
npm run db:migrate:local       # creates local D1 tables in .wrangler/state
npm run db:migrate:remote      # creates tables in the remote D1 database
```

For local dev with cloud mode, run `npm run dev` (OpenNext's dev hook emulates D1/R2 from `wrangler.jsonc`). For the production worker bundle locally:

```bash
npm run cf:build               # builds .open-next/worker.js
npm run cf:preview             # build + wrangler dev preview on Workers runtime
```

Follow **DEPLOYMENT.md** for the full go-live checklist (production Clerk keys, custom domain, secrets, verification). It also documents the interim **anonymous deploy** (no domain needed): deploy to `*.workers.dev` without Clerk keys — generation and stock search work, carousels stay in the browser, and the cloud APIs stay locked.

Deploying to `*.workers.dev` or a custom domain needs a **production Clerk instance** (dev keys are localhost-only): switch to production in the Clerk dashboard, then provide the secrets/vars to the worker:

```bash
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put UNSPLASH_ACCESS_KEY
npx wrangler secret put CLERK_SECRET_KEY
# public vars go in wrangler.jsonc "vars" or `wrangler secret put` for NEXT_PUBLIC_*:
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in,
# NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up,
# NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/editor,
# NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/editor
npm run cf:deploy
```

Never commit `.env.local` or `.dev.vars*` — both are gitignored.

Testing tip: in non-production with Clerk configured, setting `CAROUZO_DEV_USER=dev_guest` lets `curl` hit the API routes without a session. Never set it in production. `CAROUZO_DEV_USER` is intentionally read only outside production.

## How it works

```
app/
  globals.css                  Tailwind v4 semantic app tokens for light + dark themes
  layout.tsx                   Fonts, theme bootstrap, conditional ClerkProvider + cloud sync bridge
  page.tsx                     Landing page
  editor/page.tsx              Generate screen (server-guarded in cloud mode)
  editor/[id]/page.tsx         Editor for a saved deck (server-guarded in cloud mode)
  sign-in/, sign-up/           Clerk auth pages
  api/generate/route.ts        Gemini copy generation + quota + stock image matching
  api/images/search/route.ts   Unsplash search proxy
  api/decks/                   D1 deck CRUD (list, upsert, get, update, delete)
  api/settings/                D1 default brand kit
  api/assets/                  R2 image upload + owner-scoped serving
components/
  landing/Landing.tsx          Marketing page with live slide previews
  AppConfig.tsx                authEnabled context derived from runtime env
  AuthControls.tsx             Sign in/up links + Clerk UserButton
  CloudBridge.tsx              Hydrates store from D1, debounced autosave, flush on hide
  editor/                      Editor shell, slide list, canvas stage, inspector,
                               image picker, preview modal, generate form
  slides/SlideCanvas.tsx       Dispatches to a template renderer at fixed canvas size
  slides/templates/            Category-driven renderers (cards, numbered, bold, compare, steps, editorial, data, quote, CTA)
  slides/shared.tsx            Editable text, highlight parsing, image slots, brand mark
  ThemeToggle.tsx              Light/dark switch persisted to localStorage
lib/
  deck.ts                      Types, layouts, palettes, fonts, deck mutations
  templates.ts                 Template registry + sample deck
  store.ts                     Zustand store with undo/redo; localStorage or cloud hydration
  upload.ts                    Client calls for R2 asset upload + cloud deck create
  generation.ts                Request/response schemas, AI output normalisation
  images.ts                    Unsplash helpers
  export.ts                    Offscreen PNG capture (modern-screenshot), JSZip, jsPDF
  server/
    cloudflare.ts              getCloudflareContext bindings (D1, R2, env)
    auth.ts                    Clerk/dev user resolution
    page-auth.ts               Server-side redirect for protected pages
    validation.ts              Zod schemas for decks, brand, assets
    data.ts                    D1 queries
    http.ts                    JSON parsing + error helpers
migrations/
  0001_init.sql                D1 schema (decks, user_settings, assets, usage_counters)
middleware.ts                  Conditional Clerk middleware
wrangler.jsonc                 Worker + D1 + R2 bindings and vars
open-next.config.ts            OpenNext Cloudflare adapter config
```

Key design choices:

- **Slides are HTML/CSS, not images.** The LLM returns structured slide JSON; templates render it with fixed pixel dimensions 1080px wide, scaled in the editor with `transform: scale()`. Text stays crisp and editable, and exports are deterministic.
- **Inline editing** uses `contentEditable` fields that round-trip to `*highlight*` markup, so previews/exports show coloured spans while editing stays WYSIWYG.
- **Export** mounts each slide offscreen at full resolution, waits for fonts and images, captures a PNG with `modern-screenshot` (CORS-enabled for stock photos), then zips the PNGs or embeds them into a jsPDF document (one page per slide).
- **AI output is normalised** before it reaches the editor: first slide is forced to `cover`, last to `cta`, stray middle covers/CTAs become `text`, bullets are cleaned and padded, and stock photos are attached to image slides (and photo-cover templates such as Founder Story and Case Study).
- **UI theming** uses CSS custom properties exposed to Tailwind v4 (`bg-app-panel`, `text-app-muted`, …) with a `.dark` class on `<html>`. Slide canvases keep their own palettes so exported posts look identical in either mode.

## Scripts

```bash
npm run dev                # dev server (Turbopack)
npm run build              # production build
npm run start              # run the production build
npm run lint               # ESLint
npm run cf:build           # OpenNext build for Cloudflare Workers (.open-next/)
npm run cf:preview         # build + local Workers preview (wrangler dev)
npm run cf:deploy          # build + deploy to Cloudflare Workers
npm run db:migrate:local   # apply D1 migrations to the local emulated database
npm run db:migrate:remote  # apply D1 migrations to the remote database
```

## Next steps (planned phases)

1. ~~**Auth + database**~~ — done: Clerk accounts + per-user D1 storage + R2 uploads on Cloudflare's free plan, with monthly generation quotas.
2. **Billing** — Dodo Payments (or Stripe) with a free tier of a few carousels per month and a Pro plan.
3. **More inputs** — URL → carousel (article extraction) and PDF → carousel.
4. **More template categories** and AI-generated images as an optional image source.
5. **Growth** — free client-side SEO tools (image splitter, resizers, post formatter) and template landing pages.
