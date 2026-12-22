"use client";

import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { type Deck } from "@/lib/deck";
import { TEMPLATES } from "@/lib/templates";
import { PALETTES } from "@/lib/deck";

/**
 * Modern delete confirmation for workspace carousels.
 * Renders nothing when `deck` is null.
 */
export function DeleteDeckDialog({
  deck,
  onCancel,
  onConfirm,
}: {
  deck: Deck | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!deck) return;
    cancelRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [deck, onCancel]);

  if (!deck) return null;

  const template = TEMPLATES.find((t) => t.id === deck.templateId);
  const palette = PALETTES.find((p) => p.id === deck.paletteId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Delete carousel">
      <button
        type="button"
        aria-label="Cancel"
        onClick={onCancel}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="animate-fade-up relative w-full max-w-sm rounded-2xl border border-app-border bg-app-panel p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
            <Trash2 size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[17px] font-extrabold text-app-text">
              Delete this carousel?
            </h2>
            <p className="mt-1 truncate text-[13px] font-semibold text-app-muted">
              {deck.title || "Untitled carousel"}
            </p>
            <p className="text-[11.5px] text-app-faint">
              {template?.name ?? deck.templateId} · {palette?.name ?? deck.paletteId}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-app-border bg-app-bg px-3.5 py-3 text-[12.5px] leading-relaxed text-app-muted">
          This permanently deletes the carousel{deck.is_public ? " and its share link" : ""}
          . Uploaded images are removed from storage too — this can&apos;t be undone.
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-app-border px-4 py-2.5 text-[13px] font-semibold text-app-text transition hover:bg-app-hover"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-red-500"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}