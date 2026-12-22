-- AI credit top-ups: one-time Dodo Payments purchases.
-- Created 0004. Applied after 0003_share_links.sql.

-- Idempotency record: one row per successful top-up payment.
CREATE TABLE IF NOT EXISTS topup_purchases (
  payment_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  pack_id TEXT NOT NULL,
  credits INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_topup_purchases_user ON topup_purchases(user_id);

-- Persistent top-up credit balance per user (never expires).
CREATE TABLE IF NOT EXISTS credit_balances (
  user_id TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
