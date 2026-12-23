import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { DEFAULT_BRAND, type Brand, type Deck } from "../deck";
import { normalizeTemplateId } from "../templates";
import type { PlanStatus } from "@/lib/plan";

function parseDeck(raw: string): Deck | null {
  try {
    const deck = JSON.parse(raw) as Deck;
    return { ...deck, templateId: normalizeTemplateId(deck.templateId) };
  } catch {
    return null;
  }
}

type DeckRow = { data: string };
type SettingsRow = { default_brand: string };

export function monthKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function listDecks(db: D1Database, userId: string): Promise<Deck[]> {
  const result = await db
    .prepare(
      "SELECT data FROM decks WHERE user_id = ? ORDER BY updated_at DESC LIMIT 200"
    )
    .bind(userId)
    .all<DeckRow>();
  const decks: Deck[] = [];
  for (const row of result.results ?? []) {
    const deck = parseDeck(row.data);
    if (deck) decks.push(deck);
  }
  return decks;
}

export async function getDeck(
  db: D1Database,
  userId: string,
  id: string
): Promise<Deck | null> {
  const row = await db
    .prepare("SELECT data FROM decks WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .first<DeckRow>();
  if (!row) return null;
  return parseDeck(row.data);
}

/** Public share: a deck the owner opted into making public. */
export async function getPublicDeck(
  db: D1Database,
  id: string
): Promise<Deck | null> {
  const row = await db
    .prepare("SELECT data FROM decks WHERE id = ? AND is_public = 1")
    .bind(id)
    .first<DeckRow>();
  if (!row) return null;
  return parseDeck(row.data);
}

/** True when an asset id is referenced by at least one public deck. */
export async function deckReferencesAsset(
  db: D1Database,
  assetId: string
): Promise<boolean> {
  const row = await db
    .prepare(
      "SELECT 1 FROM decks WHERE is_public = 1 AND data LIKE ? LIMIT 1"
    )
    .bind(`%${assetId}%`)
    .first();
  return Boolean(row);
}

/** Public deck ids for the sitemap (newest first). */
export async function listPublicDecks(
  db: D1Database
): Promise<{ id: string; updated_at: number }[]> {
  const result = await db
    .prepare(
      "SELECT id, updated_at FROM decks WHERE is_public = 1 ORDER BY updated_at DESC LIMIT 500"
    )
    .all<{ id: string; updated_at: number }>();
  return result.results ?? [];
}

/** Upserts a deck owned by userId. Returns false if the id belongs to someone else. */
export async function upsertDeck(
  db: D1Database,
  userId: string,
  deck: Deck
): Promise<boolean> {
  const result = await db
    .prepare(
      `INSERT INTO decks (id, user_id, title, data, is_public, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         data = excluded.data,
         is_public = excluded.is_public,
         updated_at = excluded.updated_at
       WHERE decks.user_id = excluded.user_id`
    )
    .bind(
      deck.id,
      userId,
      deck.title.slice(0, 200),
      JSON.stringify(deck),
      deck.is_public ? 1 : 0,
      deck.createdAt,
      deck.updatedAt
    )
    .run();
  return (result.meta?.changes ?? 0) > 0;
}

export async function deleteDeck(
  db: D1Database,
  userId: string,
  id: string
): Promise<void> {
  await db
    .prepare("DELETE FROM decks WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .run();
}

export async function getDefaultBrand(
  db: D1Database,
  userId: string
): Promise<Brand> {
  const row = await db
    .prepare("SELECT default_brand FROM user_settings WHERE user_id = ?")
    .bind(userId)
    .first<SettingsRow>();
  if (!row) return { ...DEFAULT_BRAND };
  try {
    const parsed = JSON.parse(row.default_brand) as Partial<Brand>;
    return {
      name: typeof parsed.name === "string" ? parsed.name : DEFAULT_BRAND.name,
      handle:
        typeof parsed.handle === "string" ? parsed.handle : DEFAULT_BRAND.handle,
      logo: typeof parsed.logo === "string" ? parsed.logo : undefined,
    };
  } catch {
    return { ...DEFAULT_BRAND };
  }
}

export async function saveDefaultBrand(
  db: D1Database,
  userId: string,
  brand: Brand
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO user_settings (user_id, default_brand, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         default_brand = excluded.default_brand,
         updated_at = excluded.updated_at`
    )
    .bind(userId, JSON.stringify(brand), Date.now())
    .run();
}

export async function getMonthlyGenerationsForMonth(
  db: D1Database,
  userId: string,
  month: string
): Promise<number> {
  const row = await db
    .prepare(
      "SELECT ai_generations FROM usage_counters WHERE user_id = ? AND month = ?"
    )
    .bind(userId, month)
    .first<{ ai_generations: number }>();
  return row?.ai_generations ?? 0;
}

export async function getMonthlyGenerations(
  db: D1Database,
  userId: string
): Promise<number> {
  return getMonthlyGenerationsForMonth(db, userId, monthKey());
}

export async function incrementMonthlyGenerations(
  db: D1Database,
  userId: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO usage_counters (user_id, month, ai_generations, exports)
       VALUES (?, ?, 1, 0)
       ON CONFLICT(user_id, month) DO UPDATE SET
         ai_generations = ai_generations + 1`
    )
    .bind(userId, monthKey())
    .run();
}

const ASSET_ID_RE = /\/api\/assets\/([a-z0-9]{8,64})/gi;

/** Every asset referenced by the user's decks and default brand kit. */
export function referencedAssetIds(
  decks: Deck[],
  defaultBrand: Brand
): Set<string> {
  const ids = new Set<string>();
  const scan = (text: string) => {
    for (const m of text.matchAll(ASSET_ID_RE)) ids.add(m[1].toLowerCase());
  };
  for (const deck of decks) {
    scan(JSON.stringify(deck));
  }
  if (defaultBrand.logo) scan(defaultBrand.logo);
  return ids;
}

/**
 * Removes R2 objects + rows for uploaded images the user no longer references.
 * Only considers assets older than `olderThanMs` so an asset about to be
 * referenced by a concurrent save (autosave debounce) has a grace period.
 * Best effort — never throws.
 */
export async function cleanupOrphanedAssets(
  db: D1Database,
  bucket: R2Bucket,
  userId: string,
  olderThanMs = 60 * 60 * 1000
): Promise<void> {
  try {
    const decks = await listDecks(db, userId);
    const defaultBrand = await getDefaultBrand(db, userId);
    const referenced = referencedAssetIds(decks, defaultBrand);
    const cutoff = Date.now() - olderThanMs;

    const rows = await db
      .prepare(
        "SELECT id, r2_key FROM assets WHERE user_id = ? AND created_at < ? LIMIT 50"
      )
      .bind(userId, cutoff)
      .all<{ id: string; r2_key: string }>();

    for (const row of rows.results ?? []) {
      if (referenced.has(row.id.toLowerCase())) continue;
      try {
        await bucket.delete(row.r2_key);
      } catch {
        // Ignore R2 failures so a cleanup issue never breaks saving a deck.
      }
      await db.prepare("DELETE FROM assets WHERE id = ?").bind(row.id).run();
    }
  } catch (err) {
    console.error("Asset cleanup failed:", err);
  }
}

// ---------------------------------------------------------------------------
// Billing (Dodo Payments)
// ---------------------------------------------------------------------------

export type PlanInfo = {
  plan: "free" | "monthly" | "yearly" | "lifetime";
  status: string; // Dodo subscription status or "none"
  limit: number;
  periodEnd: number | null;
  subscriptionActive: boolean;
};

export async function getTopupCredits(
  db: D1Database,
  userId: string
): Promise<number> {
  const row = await db
    .prepare("SELECT credits FROM credit_balances WHERE user_id = ?")
    .bind(userId)
    .first<{ credits: number }>();
  return Math.max(0, row?.credits ?? 0);
}

/** Lifetime one-time credit pool balance (never expires, no monthly reset). */
export async function getLifetimeBalance(
  db: D1Database,
  userId: string
): Promise<number> {
  const row = await db
    .prepare("SELECT credits FROM lifetime_balances WHERE user_id = ?")
    .bind(userId)
    .first<{ credits: number }>();
  return Math.max(0, row?.credits ?? 0);
}

/**
 * Grants the Lifetime one-time credit pool, idempotent per purchase payment.
 * Returns false when the payment was already granted.
 */
export async function grantLifetimePool(
  db: D1Database,
  userId: string,
  paymentId: string,
  credits: number
): Promise<boolean> {
  const now = Date.now();
  const inserted = await db
    .prepare(
      `INSERT OR IGNORE INTO lifetime_grants
         (payment_id, user_id, credits, created_at)
       VALUES (?, ?, ?, ?)`
    )
    .bind(paymentId, userId, credits, now)
    .run();
  if (!inserted.meta?.changes) return false;
  await db
    .prepare(
      `INSERT INTO lifetime_balances (user_id, credits, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         credits = credits + excluded.credits,
         updated_at = excluded.updated_at`
    )
    .bind(userId, credits, now)
    .run();
  return true;
}

/** Removes a user's Lifetime pool entirely (used on refund). */
export async function clearLifetimeBalance(
  db: D1Database,
  userId: string
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO lifetime_balances (user_id, credits, updated_at)
       VALUES (?, 0, ?)
       ON CONFLICT(user_id) DO UPDATE SET credits = 0, updated_at = excluded.updated_at`
    )
    .bind(userId, Date.now())
    .run();
}

/** Plan + monthly AI-credit usage + top-up balance, for UI and AI endpoints. */
export async function getPlanStatus(
  db: D1Database,
  userId: string
): Promise<PlanStatus> {
  const [plan, used, topupCredits, lifetimeCredits] = await Promise.all([
    getUserPlan(db, userId),
    getMonthlyGenerations(db, userId),
    getTopupCredits(db, userId),
    getLifetimeBalance(db, userId),
  ]);
  const remaining = Math.max(0, plan.limit - used);
  return {
    ...plan,
    used,
    remaining,
    topupCredits,
    lifetimeCredits,
    totalRemaining: remaining + topupCredits + lifetimeCredits,
  };
}

/**
 * Records a successful top-up payment and adds its credits to the user's
 * balance. Idempotent per Dodo payment id — returns false for duplicates.
 */
export async function grantTopupCredits(
  db: D1Database,
  userId: string,
  paymentId: string,
  packId: string,
  credits: number
): Promise<boolean> {
  const now = Date.now();
  const inserted = await db
    .prepare(
      `INSERT OR IGNORE INTO topup_purchases
         (payment_id, user_id, pack_id, credits, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(paymentId, userId, packId, credits, now)
    .run();
  if (!inserted.meta?.changes) return false;
  await db
    .prepare(
      `INSERT INTO credit_balances (user_id, credits, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         credits = credits + excluded.credits,
         updated_at = excluded.updated_at`
    )
    .bind(userId, credits, now)
    .run();
  return true;
}

/**
 * Consumes one AI credit: lifetime pool first (for Lifetime plans, no monthly
 * reset), then monthly plan credits, then top-up credits. Returns the updated
 * status, or null when no credits were left.
 */
export async function consumeAiCredit(
  db: D1Database,
  userId: string
): Promise<PlanStatus | null> {
  const before = await getPlanStatus(db, userId);
  // Lifetime: a one-time pool that never resets, used before anything else.
  if (before.plan === "lifetime" && before.lifetimeCredits > 0) {
    const res = await db
      .prepare(
        `UPDATE lifetime_balances
         SET credits = credits - 1, updated_at = ?
         WHERE user_id = ? AND credits > 0`
      )
      .bind(Date.now(), userId)
      .run();
    if (res.meta?.changes) return getPlanStatus(db, userId);
    // fall through to monthly/top-up if the pool is (unexpectedly) empty
  }
  if (before.remaining > 0) {
    await incrementMonthlyGenerations(db, userId);
  } else if (before.topupCredits > 0) {
    const res = await db
      .prepare(
        `UPDATE credit_balances
         SET credits = credits - 1, updated_at = ?
         WHERE user_id = ? AND credits > 0`
      )
      .bind(Date.now(), userId)
      .run();
    if (!res.meta?.changes) return null;
  } else {
    return null;
  }
  return getPlanStatus(db, userId);
}

function parseLimit(raw: string | undefined, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export async function getUserPlan(
  db: D1Database,
  userId: string
): Promise<PlanInfo> {
  const row = await db
    .prepare(
      "SELECT plan, status, current_period_end FROM subscriptions WHERE user_id = ?"
    )
    .bind(userId)
    .first<{ plan: string; status: string; current_period_end: number | null }>();

  if (!row) {
    return {
      plan: "free",
      status: "none",
      limit: parseLimit(process.env.FREE_MONTHLY_GENERATIONS, 10),
      periodEnd: null,
      subscriptionActive: false,
    };
  }

  // Lifetime grants never expire — no period end required to stay active.
  const plan =
    row.plan === "monthly" ||
    row.plan === "yearly" ||
    row.plan === "lifetime"
      ? row.plan
      : "monthly"; // legacy "pro" rows map to monthly
  const active =
    (row.status === "active" || row.status === "past_due") &&
    (plan === "lifetime" ||
      !row.current_period_end ||
      row.current_period_end > Date.now());

  // Lifetime has no per-month quota — its one-time pool is returned separately
  // via getPlanStatus (lifetime_balances). A monthly limit is irrelevant.
  const lifetimeMonthlyLimit = 0;

  return {
    plan: active ? plan : "free",
    status: row.status,
    limit: active
      ? plan === "lifetime"
        ? lifetimeMonthlyLimit
        : parseLimit(process.env.PRO_MONTHLY_GENERATIONS, 300)
      : parseLimit(process.env.FREE_MONTHLY_GENERATIONS, 10),
    periodEnd: row.current_period_end,
    subscriptionActive: active,
  };
}

export async function upsertSubscription(
  db: D1Database,
  userId: string,
  fields: {
    plan: "free" | "monthly" | "yearly" | "lifetime";
    status: string;
    dodoCustomerId: string | null;
    dodoSubscriptionId: string | null;
    currentPeriodEnd: number | null;
  }
): Promise<void> {
  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO subscriptions
         (user_id, plan, status, dodo_customer_id, dodo_subscription_id, current_period_end, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         plan = excluded.plan,
         status = excluded.status,
         dodo_customer_id = COALESCE(excluded.dodo_customer_id, subscriptions.dodo_customer_id),
         dodo_subscription_id = COALESCE(excluded.dodo_subscription_id, subscriptions.dodo_subscription_id),
         current_period_end = excluded.current_period_end,
         updated_at = excluded.updated_at`
    )
    .bind(
      userId,
      fields.plan,
      fields.status,
      fields.dodoCustomerId,
      fields.dodoSubscriptionId,
      fields.currentPeriodEnd,
      now,
      now
    )
    .run();
}

export type SubscriptionRow = {
  plan: string;
  status: string;
  dodo_customer_id: string | null;
  dodo_subscription_id: string | null;
  current_period_end: number | null;
};

export type BillingPurchaseRow = {
  payment_id: string;
  user_id: string;
  kind: string;
  subscription_id: string | null;
  product_id: string | null;
  amount: number | null;
  currency: string | null;
  purchased_at: number;
  usage_baseline: number;
  refund_id: string | null;
  refunded_at: number | null;
};

export async function recordBillingPurchase(
  db: D1Database,
  fields: {
    paymentId: string;
    userId: string;
    kind: string;
    subscriptionId?: string | null;
    productId?: string | null;
    amount?: number | null;
    currency?: string | null;
    purchasedAt: number;
    usageBaseline: number;
  }
): Promise<void> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO billing_purchases
         (payment_id, user_id, kind, subscription_id, product_id, amount, currency,
          purchased_at, usage_baseline, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      fields.paymentId,
      fields.userId,
      fields.kind,
      fields.subscriptionId ?? null,
      fields.productId ?? null,
      fields.amount ?? null,
      fields.currency ?? null,
      fields.purchasedAt,
      fields.usageBaseline,
      Date.now()
    )
    .run();
}

export async function getBillingPurchase(
  db: D1Database,
  paymentId: string
): Promise<BillingPurchaseRow | null> {
  const row = await db
    .prepare(
      `SELECT payment_id, user_id, kind, subscription_id, product_id, amount, currency,
              purchased_at, usage_baseline, refund_id, refunded_at
       FROM billing_purchases WHERE payment_id = ?`
    )
    .bind(paymentId)
    .first<BillingPurchaseRow>();
  return row ?? null;
}

export async function markPurchaseRefunded(
  db: D1Database,
  paymentId: string,
  refundId: string,
  refundedAt: number
): Promise<void> {
  await db
    .prepare(
      `UPDATE billing_purchases
       SET refund_id = ?, refunded_at = ?
       WHERE payment_id = ? AND refunded_at IS NULL`
    )
    .bind(refundId, refundedAt, paymentId)
    .run();
}

export async function markSubscriptionRefunded(
  db: D1Database,
  userId: string
): Promise<void> {
  await db
    .prepare(
      `UPDATE subscriptions
       SET plan = 'free', status = 'refunded', current_period_end = NULL, updated_at = ?
       WHERE user_id = ?`
    )
    .bind(Date.now(), userId)
    .run();
}

export async function getTopupPurchaseByPayment(
  db: D1Database,
  paymentId: string
): Promise<{ user_id: string; credits: number; pack_id: string } | null> {
  const row = await db
    .prepare(
      "SELECT user_id, credits, pack_id FROM topup_purchases WHERE payment_id = ?"
    )
    .bind(paymentId)
    .first<{ user_id: string; credits: number; pack_id: string }>();
  return row ?? null;
}

export async function deductTopupCredits(
  db: D1Database,
  userId: string,
  credits: number
): Promise<void> {
  if (credits <= 0) return;
  await db
    .prepare(
      `UPDATE credit_balances
       SET credits = MAX(0, credits - ?), updated_at = ?
       WHERE user_id = ?`
    )
    .bind(credits, Date.now(), userId)
    .run();
}

/**
 * Claims a refund webhook for idempotent processing. Returns false when this
 * refund or any prior refund for the same payment was already handled.
 */
export async function claimRefundEvent(
  db: D1Database,
  fields: {
    refundId: string;
    paymentId: string;
    userId: string | null;
    kind: string | null;
  }
): Promise<boolean> {
  const existing = await db
    .prepare(
      `SELECT 1 FROM refund_events
       WHERE refund_id = ? OR payment_id = ?
       LIMIT 1`
    )
    .bind(fields.refundId, fields.paymentId)
    .first();
  if (existing) return false;
  const result = await db
    .prepare(
      `INSERT OR IGNORE INTO refund_events
         (refund_id, payment_id, user_id, kind, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(
      fields.refundId,
      fields.paymentId,
      fields.userId,
      fields.kind,
      Date.now()
    )
    .run();
  return Boolean(result.meta?.changes);
}

export async function getSubscriptionForUser(
  db: D1Database,
  userId: string
): Promise<SubscriptionRow | null> {
  const row = await db
    .prepare(
      `SELECT plan, status, dodo_customer_id, dodo_subscription_id, current_period_end
       FROM subscriptions WHERE user_id = ?`
    )
    .bind(userId)
    .first<SubscriptionRow>();
  return row ?? null;
}

export async function saveCustomerMapping(
  db: D1Database,
  fields: { customerId: string; userId: string; email: string }
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO billing_mappings (customer_id, user_id, email, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(customer_id) DO UPDATE SET
         user_id = excluded.user_id,
         email = excluded.email,
         updated_at = excluded.updated_at`
    )
    .bind(fields.customerId, fields.userId, fields.email, Date.now())
    .run();
}

export async function getCustomerForUser(
  db: D1Database,
  userId: string
): Promise<{ customerId: string; email: string } | null> {
  const row = await db
    .prepare(
      "SELECT customer_id, email FROM billing_mappings WHERE user_id = ? LIMIT 1"
    )
    .bind(userId)
    .first<{ customer_id: string; email: string }>();
  if (!row) return null;
  return { customerId: row.customer_id, email: row.email };
}

export async function findUserIdByCustomerId(
  db: D1Database,
  customerId: string
): Promise<string | null> {
  const row = await db
    .prepare("SELECT user_id FROM billing_mappings WHERE customer_id = ?")
    .bind(customerId)
    .first<{ user_id: string }>();
  return row?.user_id ?? null;
}

export async function recordBillingSession(
  db: D1Database,
  fields: { sessionId: string; userId: string; productId: string }
): Promise<void> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO billing_sessions (session_id, user_id, product_id, created_at)
       VALUES (?, ?, ?, ?)`
    )
    .bind(fields.sessionId, fields.userId, fields.productId, Date.now())
    .run();
}
