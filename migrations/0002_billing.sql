-- Billing: Dodo Payments subscriptions + user identity mapping.
-- Created 0002. Applied after 0001_init.sql.

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id TEXT PRIMARY KEY,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'none',
  dodo_customer_id TEXT,
  dodo_subscription_id TEXT,
  current_period_end INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_customer ON subscriptions(dodo_customer_id);

-- Maps Dodo customers to Carouzo users so webhooks can resolve identity by
-- customer_id alone (subscription payloads only expose customer_id).
CREATE TABLE IF NOT EXISTS billing_mappings (
  customer_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  email TEXT,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_billing_mappings_user ON billing_mappings(user_id);

-- Tracks the checkout sessions we started, for auditing/reconciliation.
CREATE TABLE IF NOT EXISTS billing_sessions (
  session_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);