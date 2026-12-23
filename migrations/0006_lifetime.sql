-- Lifetime plan one-time credit pool: granted once at purchase, never resets.
-- Created 0006. Applied after 0005_refunds.sql.

-- Persistent lifetime credit balance per user (never expires, no monthly reset).
CREATE TABLE IF NOT EXISTS lifetime_balances (
  user_id TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

-- Idempotency record: one row per lifetime purchase payment that granted the pool.
CREATE TABLE IF NOT EXISTS lifetime_grants (
  payment_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  credits INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lifetime_grants_user ON lifetime_grants(user_id);