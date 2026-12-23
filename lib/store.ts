"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { DEFAULT_BRAND, type Brand, type Deck } from "./deck";
import { normalizeTemplateId } from "./templates";

function normalizeDeck(deck: Deck): Deck {
  return { ...deck, templateId: normalizeTemplateId(deck.templateId) };
}

const MAX_HISTORY = 60;

// Cloud mode keeps decks in D1; localStorage is only used for the local/offline
// mode when Clerk isn't configured (e.g. someone self-hosting without auth).
let localPersistenceDisabled = false;

export function setLocalPersistenceDisabled(disabled: boolean): void {
  localPersistenceDisabled = disabled;
}

type DeckStore = {
  hydrated: boolean;
  decks: Record<string, Deck>;
  defaultBrand: Brand;
  activeId: string | null;
  past: Deck[];
  future: Deck[];
  lastKey: { key: string; at: number } | null;

  setHydrated: () => void;
  hydrateCloud: (decks: Deck[], defaultBrand: Brand) => void;
  resetCloud: () => void;
  putDeck: (deck: Deck) => void;
  mutate: (id: string, recipe: (deck: Deck) => Deck, historyKey?: string) => void;
  mutateWithResult: (
    id: string,
    recipe: (deck: Deck) => { deck: Deck; slideId?: string }
  ) => string | undefined;
  openDeck: (id: string) => void;
  undo: () => void;
  redo: () => void;
  removeDeck: (id: string) => void;
  setDefaultBrand: (brand: Brand) => void;
};

export const useDeckStore = create<DeckStore>()(
  persist(
    (set, get) => ({
      hydrated: false,
      decks: {},
      defaultBrand: { ...DEFAULT_BRAND },
      activeId: null,
      past: [],
      future: [],
      lastKey: null,

      setHydrated: () => set({ hydrated: true }),

      hydrateCloud: (decks, defaultBrand) =>
        set((s) => ({
          decks: Object.fromEntries(
            decks.map((d) => [d.id, normalizeDeck(d)])
          ),
          defaultBrand: { ...DEFAULT_BRAND, ...defaultBrand },
          hydrated: true,
          activeId: s.activeId,
          past: [],
          future: [],
          lastKey: null,
        })),

      resetCloud: () =>
        set({
          decks: {},
          defaultBrand: { ...DEFAULT_BRAND },
          hydrated: true,
          activeId: null,
          past: [],
          future: [],
          lastKey: null,
        }),

      putDeck: (deck) =>
        set((s) => ({
          decks: { ...s.decks, [deck.id]: normalizeDeck(deck) },
        })),

      mutate: (id, recipe, historyKey) =>
        set((s) => {
          const current = s.decks[id];
          if (!current) return s;
          const next = recipe(current);
          if (next === current) return s;
          const now = Date.now();
          const coalesce =
            !!historyKey &&
            s.lastKey?.key === historyKey &&
            now - s.lastKey.at < 900;
          const past = coalesce ? s.past : [...s.past, current].slice(-MAX_HISTORY);
          return {
            decks: {
              ...s.decks,
              [id]: { ...next, updatedAt: now },
            },
            past,
            future: [],
            lastKey: historyKey ? { key: historyKey, at: now } : null,
          };
        }),

      mutateWithResult: (id, recipe) => {
        const current = get().decks[id];
        if (!current) return undefined;
        const { deck, slideId } = recipe(current);
        if (deck !== current) {
          get().mutate(id, () => deck);
        }
        return slideId;
      },

      openDeck: (id) =>
        set((s) => {
          if (s.activeId === id) return s;
          return { activeId: id, past: [], future: [], lastKey: null };
        }),

      undo: () =>
        set((s) => {
          const id = s.activeId;
          if (!id || s.past.length === 0) return s;
          const current = s.decks[id];
          const previous = s.past[s.past.length - 1];
          if (!current || !previous) return s;
          return {
            decks: { ...s.decks, [id]: previous },
            past: s.past.slice(0, -1),
            future: [current, ...s.future].slice(0, MAX_HISTORY),
            lastKey: null,
          };
        }),

      redo: () =>
        set((s) => {
          const id = s.activeId;
          if (!id || s.future.length === 0) return s;
          const current = s.decks[id];
          const next = s.future[0];
          if (!current || !next) return s;
          return {
            decks: { ...s.decks, [id]: next },
            past: [...s.past, current].slice(-MAX_HISTORY),
            future: s.future.slice(1),
            lastKey: null,
          };
        }),

      removeDeck: (id) =>
        set((s) => {
          const decks = { ...s.decks };
          delete decks[id];
          return {
            decks,
            activeId: s.activeId === id ? null : s.activeId,
            past: [],
            future: [],
          };
        }),

      setDefaultBrand: (brand) => set({ defaultBrand: { ...brand } }),
    }),
    {
      name: "carouzo-maker-v1",
      storage: createJSONStorage(() => ({
        getItem: (name) =>
          typeof window === "undefined" || localPersistenceDisabled
            ? null
            : window.localStorage.getItem(name),
        setItem: (name, value) => {
          if (typeof window !== "undefined" && !localPersistenceDisabled) {
            window.localStorage.setItem(name, value);
          }
        },
        removeItem: (name) => {
          if (typeof window !== "undefined" && !localPersistenceDisabled) {
            window.localStorage.removeItem(name);
          }
        },
      })),
      partialize: (s) => ({
        decks: s.decks,
        defaultBrand: s.defaultBrand,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<DeckStore>;
        const decks = p.decks
          ? Object.fromEntries(
              Object.entries(p.decks).map(([id, d]) => [id, normalizeDeck(d)])
            )
          : current.decks;
        return { ...current, ...p, decks };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Failed to load saved decks", error);
          useDeckStore.setState({ hydrated: true });
        } else {
          state?.setHydrated();
        }
      },
    }
  )
);
