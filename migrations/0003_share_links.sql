-- Share links: public decks + public asset serving.
ALTER TABLE decks ADD COLUMN is_public INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_decks_public ON decks(is_public);