import type { D1Database } from "@cloudflare/workers-types";
import { DEFAULT_BRAND, type Brand, type Deck } from "../deck";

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
    try {
      decks.push(JSON.parse(row.data) as Deck);
    } catch {
      // Ignore corrupt rows rather than breaking the whole workspace.
    }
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
  try {
    return JSON.parse(row.data) as Deck;
  } catch {
    return null;
  }
}

/** Upserts a deck owned by userId. Returns false if the id belongs to someone else. */
export async function upsertDeck(
  db: D1Database,
  userId: string,
  deck: Deck
): Promise<boolean> {
  const result = await db
    .prepare(
      `INSERT INTO decks (id, user_id, title, data, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         data = excluded.data,
         updated_at = excluded.updated_at
       WHERE decks.user_id = excluded.user_id`
    )
    .bind(
      deck.id,
      userId,
      deck.title.slice(0, 200),
      JSON.stringify(deck),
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

export async function getMonthlyGenerations(
  db: D1Database,
  userId: string
): Promise<number> {
  const row = await db
    .prepare(
      "SELECT ai_generations FROM usage_counters WHERE user_id = ? AND month = ?"
    )
    .bind(userId, monthKey())
    .first<{ ai_generations: number }>();
  return row?.ai_generations ?? 0;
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
