-- 7-day refunds: plan purchase records (usage baseline at purchase) and
-- idempotent refund webhook tracking.
-- Applied after 0004_topups.sql.

CREATE TABLE IF NOT EXISTS billing_purchases (
  payment_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL, -- monthly | yearly | lifetime | topup
  subscription_id TEXT,
  product_id TEXT,
  amount INTEGER,
  currency TEXT,
  purchased_at INTEGER NOT NULL,
  usage_baseline INTEGER NOT NULL DEFAULT 0,
  refund_id TEXT,
  refunded_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_billing_purchases_user
  ON billing_purchases(user_id, purchased_at DESC);

CREATE TABLE IF NOT EXISTS refund_events (
  refund_id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL,
  user_id TEXT,
  kind TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_refund_events_payment
  ON refund_events(payment_id);
