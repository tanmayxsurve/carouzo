# Deploying Carouzo to Cloudflare Workers

How to take the app from the repo to a live worker. Everything is already wired
in `wrangler.jsonc` (worker name `carouzo`, D1 `carouzo-db`, R2 `carouzo-uploads`).

**Current status: deployed in anonymous mode** at
`https://carouzo.survextanmay.workers.dev` (no domain, no Clerk yet). See
"Interim deploy without a domain" below; follow the rest of this file when the
domain + production Clerk keys are ready.

## Interim deploy without a domain (no Clerk)

Until a custom domain and Clerk production keys exist, deploy in **anonymous
mode**: AI generation and stock photo search work (Gemini/Unsplash secrets),
everything else stays in the visitor's browser (localStorage/editor/export),
and the D1/R2 cloud APIs are disabled so no data leaks. Clerk keys must be
absent from the bundle — they're dev-only and only work on localhost anyway.

```bash
# 1. API keys as worker secrets (once, values never printed):
#    grep the value from .env.local and pipe it, e.g.:
grep '^GEMINI_API_KEY=' .env.local | cut -d= -f2- | tr -d '\r' | npx wrangler secret put GEMINI_API_KEY
grep '^UNSPLASH_ACCESS_KEY=' .env.local | cut -d= -f2- | tr -d '\r' | npx wrangler secret put UNSPLASH_ACCESS_KEY

# 2. Stash dev Clerk keys so the bundle builds without them, deploy, restore:
mv .env.local .env.local.dev
npm run cf:deploy
mv .env.local.dev .env.local

# 3. After deploy, set the canonical URL (robots/sitemap):
printf '%s' 'https://carouzo.survextanmay.workers.dev' | npx wrangler secret put NEXT_PUBLIC_SITE_URL
```

Anonymous mode is implemented in code: `getCurrentUserId()` returns `local-dev`
when Clerk isn't configured, `requireUserAndDb()` refuses with 503, and the
monthly quota is skipped for the shared anonymous id (per-IP rate limits still
apply). When Clerk + a domain are ready, just drop the production keys into the
deploy and the same bundle switches to cloud mode automatically.

## Before you start (cloud mode)

- [ ] You're logged in: `npx wrangler login`
- [ ] The remote D1 schema is applied: `npm run db:migrate:remote`
- [ ] You have **production** Clerk keys (dev keys only work on localhost):
  - Clerk dashboard → **Production instance** (this requires a custom domain,
    see below)
  - Grab `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (pk_live_…) and `CLERK_SECRET_KEY` (sk_live_…)
  - Set the instance's sign-in / sign-up URLs and post-auth redirect to `/editor`

### Custom domain (required for production Clerk + a real site)

1. Add your domain (e.g. `carouzo.com`) in Cloudflare and to the worker
   (`npx wrangler routes add` or the dashboard → Workers → **carouzo** → settings → Domains & Routes).
2. Add the domain to the Clerk production instance and verify it with the DNS
   record Clerk provides.
3. In the Clerk dashboard set your instance's
   `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`,
   and fallback redirects to `/editor`.

No custom domain handy? Deploy to `carouzo.workers.dev` first to smoke-test the
worker itself (Clerk prod on workers.dev may not verify; fine for testing with
`CAROUZO_DEV_USER`-style local checks or a temporary Clerk dev instance).

## First deploy

```bash
# 1. Secrets (each prompts for a value; /paste/baked-in)
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put UNSPLASH_ACCESS_KEY
npx wrangler secret put CLERK_SECRET_KEY

# 2. Public vars — set the same list as worker vars/secrets:
npx wrangler secret put NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
npx wrangler secret put NEXT_PUBLIC_CLERK_SIGN_IN_URL   # /sign-in
npx wrangler secret put NEXT_PUBLIC_CLERK_SIGN_UP_URL   # /sign-up
npx wrangler secret put NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL  # /editor
npx wrangler secret put NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL  # /editor
npx wrangler secret put NEXT_PUBLIC_SITE_URL            # https://yourdomain.com

# 3. (Optional) tune free-plan limits
npx wrangler secret put FREE_MONTHLY_GENERATIONS        # e.g. 30

# 4. Build + deploy
npm run cf:deploy
```

> `vars` vs `secrets`: either works on Workers (both land in
> `process.env`). Secrets hide values; `vars` are visible in the dashboard.
> Public values can go in either — keep real API keys as secrets.

## Verify after deploy

- [ ] `https://your-domain/` loads, header shows the **Carouzo** logo + sign-in links
- [ ] `/editor` redirects signed-out visitors to `/sign-in`
- [ ] Sign up → lands in `/editor`, can generate a carousel
- [ ] Save a deck → edit → reload → still there (D1)
- [ ] Upload a logo → reload → still there (R2)
- [ ] Export PNG zip + PDF matches the preview with self-hosted fonts (free plan adds a Carouzo watermark; paid plans export watermark-free)
- [ ] `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/privacy`, `/terms`, 404 page work
- [ ] Response headers include `X-Content-Type-Options: nosniff` etc.
- [ ] Google search console + Bing webmaster verify the domain; submit sitemap

## Local preview of the built worker (no Cloudflare account needed)

```bash
npm run cf:preview     # opennextjs-cloudflare build && preview (wrangler dev)
```

Uses the local D1/R2 emulation. To test cloud mode locally in the preview, put
your dev keys in `.dev.vars` (gitignored) and restart.

## Rollback / updates

- Every deploy is immutable; roll back to a previous one in the dashboard
  (Workers → carouzo → Deployments).
- DB schema changes: add a new file under `migrations/`, then
  `npm run db:migrate:remote` before re-deploying the worker.
- Old R2 objects become orphaned automatically: any asset not referenced by a
  deck or the brand kit for 1 h is deleted on the next save (see
  `cleanupOrphanedAssets` in `lib/server/data.ts`).

## Free-plan guardrails (Cloudflare)

- Workers: 100k requests/day
- D1: 5M rows read/day, 100k rows written/day
- R2: 10 GB storage, 1M Class A ops/day

Rate limits in-app: 12 AI generations / 5 min per IP, 60 stock searches / 5 min
per IP, plus the monthly per-user quota (`FREE_MONTHLY_GENERATIONS`, default 30).

## Known setup notes

### Billing (Dodo Payments)

1. **Dodo side** (app.dodopayments.com):
   - Create **three subscription/plan products**:
     - **Monthly** — subscription, $5/month (long subscription period so it renews — see Dodo's "period longer than payment frequency" note)
     - **Yearly** — subscription, $49/year
     - **Lifetime** — **one-time payment** product, $99
   - Create **three AI credit top-up products** (all **one-time payments**):
     - **Starter** — $2 for 100 AI credits
     - **Plus** — $7 for 500 AI credits
     - **Power** — $15 for 1,500 AI credits
   - Developer → API Keys: copy the API key.
   - Developer → Webhooks: add `https://your-domain.com/api/billing/webhook` and copy the webhook secret. Subscribe to the `subscription.*` events, **`payment.succeeded`**, and **`refund.succeeded`** (Lifetime and top-ups are one-time purchases; refunds need `refund.succeeded` so dashboard refunds also revoke access/credits).
   - Brand policies (Settings → Brand/Checkout policies): set the **Refund policy** link to `https://www.carouzo.site/refund-policy` (alongside Terms and Privacy) so Dodo checkout displays the same no-refund policy.
2. **Worker secrets/vars** (same pattern as the Clerk keys above, both at build and runtime):
   `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_KEY`, `DODO_PAYMENTS_ENVIRONMENT`
   (`test_mode`/`live_mode`), `DODO_MONTHLY_PRODUCT_ID`, `DODO_YEARLY_PRODUCT_ID`,
   `DODO_LIFETIME_PRODUCT_ID`, `DODO_TOPUP_100_PRODUCT_ID`, `DODO_TOPUP_500_PRODUCT_ID`,
   `DODO_TOPUP_1500_PRODUCT_ID`, `PRO_MONTHLY_GENERATIONS`.
3. **Flow**: `/pricing` → "Get Monthly/Yearly/Lifetime" or "Top up" → `POST /api/billing/checkout { plan }` / `{ topup }`
   creates (or reuses) a Dodo customer mapped to the Clerk user, then redirects to hosted
   checkout. Dodo webhooks update the `subscriptions` table (subscription events → monthly/
   yearly; `payment.succeeded` → lifetime, which never expires) and `credit_balances`
   (top-up `payment.succeeded` → credits added, idempotent per `payment_id`, recorded in
   `topup_purchases`). Monthly plan credits are consumed first; top-up credits are used
   after that, never expire and reset-proof. Buying Lifetime while on an active
   Monthly/Yearly plan immediately upgrades to Lifetime, cancels the old Dodo subscription
   at period end, and ignores stale subscription events so Lifetime is never downgraded.
   `/api/billing/portal` points recurring subscribers at Dodo's customer portal.
   `payment.succeeded` also records each plan payment in `billing_purchases` so
   refunds/reversals can be matched to the user and plan. Refunds are **not
   offered** — all plan and top-up purchases are final and non-refundable.
   `refund.succeeded` is still handled so any refund or reversal issued by Dodo
   Payments or the card network cancels any recurring subscription immediately,
   returns the account to Free, and deducts refunded top-up credits. There is no
   self-service refund endpoint.
4. Billing needs **cloud mode** (Clerk keys) — anonymous mode has no accounts to bill.
5. **Database migrations:** apply `migrations/0004_topups.sql` and
   `migrations/0005_refunds.sql`:
   ```bash
   npx wrangler d1 execute carouzo-db --remote --file=migrations/0004_topups.sql
   npx wrangler d1 execute carouzo-db --remote --file=migrations/0005_refunds.sql
   ```

#### Testing in Dodo test mode, then switching to live

Dodo test and live modes have **separate API keys, webhook secrets and product
IDs**, so switching means replacing the same five secrets — no code change or
redeploy needed.

1. In the Dodo dashboard switch the mode toggle to **Test Mode**.
2. Create the test products (Monthly subscription $5, Yearly subscription
   $49, Lifetime one-time $99, plus top-up one-time products: 100 credits $2,
   500 credits $7, 1,500 credits $15) and copy their **test** product IDs.
3. Create a **test** API key, and a **test** webhook:
   `https://www.carouzo.site/api/billing/webhook` with all `subscription.*`
   events + `payment.succeeded` + `refund.succeeded`.
4. Set the worker secrets (enter each value at the prompt):
   ```bash
   npx wrangler secret put DODO_PAYMENTS_API_KEY          # test key
   npx wrangler secret put DODO_PAYMENTS_WEBHOOK_KEY      # test webhook secret
   npx wrangler secret put DODO_MONTHLY_PRODUCT_ID        # test product id
   npx wrangler secret put DODO_YEARLY_PRODUCT_ID         # test product id
   npx wrangler secret put DODO_LIFETIME_PRODUCT_ID       # test product id
   npx wrangler secret put DODO_TOPUP_100_PRODUCT_ID      # test product id
   npx wrangler secret put DODO_TOPUP_500_PRODUCT_ID      # test product id
   npx wrangler secret put DODO_TOPUP_1500_PRODUCT_ID     # test product id
   npx wrangler secret put DODO_PAYMENTS_ENVIRONMENT      # value: test_mode
   ```
   `/pricing` will show a "Test mode — payments are simulated" badge while
   `DODO_PAYMENTS_ENVIRONMENT` is `test_mode`.
5. Run test purchases with Dodo test cards; verify the plan updates:
   ```bash
   npx wrangler d1 execute carouzo-db --remote \
     --command "SELECT user_id, plan, status, current_period_end FROM subscriptions"
   ```
6. **Switch to live:** flip the dashboard to Live Mode, create the live products
   (same prices, including the top-up packs), live API key, and live webhook (same
   URL + events). Update all product id + billing secrets above to the live values
   and set `DODO_PAYMENTS_ENVIRONMENT=live_mode`. The test-mode badge disappears
   and existing test subscriptions/top-up balances do not carry over.
   Verify top-ups with:
   ```bash
   npx wrangler d1 execute carouzo-db --remote \
     --command "SELECT user_id, credits FROM credit_balances"
   ```

- **Build-time env gotcha (important):** OpenNext embeds the build machine's
  `.env*` values into the worker, so a deploy run from this repo would bundle
  the *dev* Clerk keys from `.env.local` — and dev keys only work on localhost.
  Before the first (and every) production deploy, build with production env:
  ```bash
  # from the repo root — stash dev keys temporarily
  mv .env.local .env.local.dev
  # export production values for the build, e.g.:
  export NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
  export CLERK_SECRET_KEY=sk_live_...
  export NEXT_PUBLIC_SITE_URL=https://carouzo.com
  npm run cf:deploy
  unset NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY CLERK_SECRET_KEY NEXT_PUBLIC_SITE_URL
  mv .env.local.dev .env.local
  ```
  Worker secrets (`npx wrangler secret put ...`) still provide runtime values;
  this step ensures the *bundle* carries production public keys/URLs.
  Sanity-check after deploy: sign out visitors must land on `/sign-in` and the
  page source should contain your production publishable key, not a `pk_test_` value.
- A local `npm run cf:preview` with dev keys in `.env.local` behaves like cloud
  mode (sign-in required) — expected, not a deploy bug.
- Worker must not run `npm run dev` and `npm run cf:deploy` against the same
  `.next` simultaneously — always `rm -rf .next` won't be needed since the
  fonts are self-hosted now, but if a deploy/start ever errors oddly, clear
  `.next` and retry.
- Never commit `.env.local` or `.dev.vars*` (both gitignored).