"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useDeckStore, setLocalPersistenceDisabled } from "@/lib/store";
import type { Brand, Deck } from "@/lib/deck";

/**
 * Keeps signed-in workspace data in sync with D1:
 * - loads the user's decks + default brand once Clerk is ready
 * - debounces autosaves for deck/brand edits
 * - flushes pending saves when the tab is hidden or closed
 */
export function CloudBridge() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [ready, setReady] = useState(false);

  // Load the signed-in user's workspace from the server.
  useEffect(() => {
    if (!isLoaded) return;

    // In cloud mode localStorage must never persist another account's decks.
    setLocalPersistenceDisabled(true);
    setReady(false);

    if (!isSignedIn || !userId) {
      useDeckStore.getState().resetCloud();
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/decks", { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`Failed to load decks (${res.status})`);
        }
        const data = (await res.json()) as {
          decks?: Deck[];
          defaultBrand?: Brand;
        };
        if (cancelled) return;
        useDeckStore
          .getState()
          .hydrateCloud(
            Array.isArray(data.decks) ? data.decks : [],
            data.defaultBrand ?? useDeckStore.getState().defaultBrand
          );
      } catch (err) {
        console.error("Failed to load saved carousels:", err);
        if (!cancelled) {
          useDeckStore
            .getState()
            .hydrateCloud([], useDeckStore.getState().defaultBrand);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId]);

  // Autosave deck + brand edits with a short debounce.
  useEffect(() => {
    if (!ready || !isSignedIn || !userId) return;

    const deckTimers = new Map<string, ReturnType<typeof setTimeout>>();
    const dirtyDecks = new Set<string>();
    let settingsTimer: ReturnType<typeof setTimeout> | null = null;
    let settingsDirty = false;

    async function putDeck(id: string) {
      const deck = useDeckStore.getState().decks[id];
      if (!deck) return;
      try {
        const res = await fetch(`/api/decks/${encodeURIComponent(id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deck }),
          keepalive: true,
        });
        if (!res.ok) {
          console.error("Could not save carousel:", res.status, await res.text());
        }
      } catch (err) {
        console.error("Could not save carousel:", err);
      }
    }

    function scheduleDeckSave(id: string) {
      dirtyDecks.add(id);
      const existing = deckTimers.get(id);
      if (existing) clearTimeout(existing);
      deckTimers.set(
        id,
        setTimeout(() => {
          deckTimers.delete(id);
          if (!dirtyDecks.has(id)) return;
          dirtyDecks.delete(id);
          void putDeck(id);
        }, 600)
      );
    }

    async function putSettings() {
      try {
        const res = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            defaultBrand: useDeckStore.getState().defaultBrand,
          }),
          keepalive: true,
        });
        if (!res.ok) {
          console.error("Could not save brand settings:", res.status);
        }
      } catch (err) {
        console.error("Could not save brand settings:", err);
      }
    }

    function scheduleSettingsSave() {
      settingsDirty = true;
      if (settingsTimer) clearTimeout(settingsTimer);
      settingsTimer = setTimeout(() => {
        settingsTimer = null;
        if (!settingsDirty) return;
        settingsDirty = false;
        void putSettings();
      }, 600);
    }

    function flush() {
      for (const [id, timer] of deckTimers) {
        clearTimeout(timer);
        deckTimers.delete(id);
        if (dirtyDecks.has(id)) {
          dirtyDecks.delete(id);
          void putDeck(id);
        }
      }
      if (settingsTimer) {
        clearTimeout(settingsTimer);
        settingsTimer = null;
      }
      if (settingsDirty) {
        settingsDirty = false;
        void putSettings();
      }
    }

    const unsubscribe = useDeckStore.subscribe((state, prev) => {
      if (state.decks !== prev.decks) {
        for (const [id, deck] of Object.entries(state.decks)) {
          if (deck !== prev.decks[id]) scheduleDeckSave(id);
        }
        for (const id of Object.keys(prev.decks)) {
          if (!(id in state.decks)) {
            dirtyDecks.delete(id);
            const timer = deckTimers.get(id);
            if (timer) clearTimeout(timer);
            deckTimers.delete(id);
            void fetch(`/api/decks/${encodeURIComponent(id)}`, {
              method: "DELETE",
              keepalive: true,
            }).catch(() => {});
          }
        }
      }
      if (state.defaultBrand !== prev.defaultBrand) {
        scheduleSettingsSave();
      }
    });

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      unsubscribe();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      for (const timer of deckTimers.values()) clearTimeout(timer);
      if (settingsTimer) clearTimeout(settingsTimer);
    };
  }, [ready, isSignedIn, userId]);

  return null;
}
