"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Link2, Plus, Sparkles, Trash2 } from "lucide-react";
import { GenerateForm } from "./GenerateForm";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { useAppConfig } from "@/components/AppConfig";
import { useDeckStore } from "@/lib/store";
import { type Deck } from "@/lib/deck";
import { TEMPLATES } from "@/lib/templates";
import { PALETTES } from "@/lib/deck";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function DeckCard({ deck }: { deck: Deck }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const cover = deck.slides[0];
  const template = TEMPLATES.find((t) => t.id === deck.templateId);
  const palette = PALETTES.find((p) => p.id === deck.paletteId);

  const askDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    // Second click — really delete. CloudBridge syncs the DELETE to D1/R2.
    useDeckStore.getState().removeDeck(deck.id);
  };

  return (
    <button
      type="button"
      onClick={() => router.push(`/editor/${encodeURIComponent(deck.id)}`)}
      className="group relative overflow-hidden rounded-2xl border border-app-border bg-app-panel text-left transition hover:border-app-faint hover:shadow-lg"
    >
      <div className="mx-auto mt-3 h-[160px] w-[128px] overflow-hidden rounded-xl bg-app-soft">
        {cover && (
          <div
            style={{
              width: 1080,
              height: deck.aspect === "1:1" ? 1080 : 1350,
              transform: "scale(0.12)",
              transformOrigin: "top left",
            }}
          >
            <SlideCanvas deck={deck} slide={cover} index={0} total={deck.slides.length} />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-1 px-3.5 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-app-text">
              {deck.title || "Untitled carousel"}
            </p>
            {deck.is_public && (
              <span title="Public share link" className="text-app-faint">
                <Link2 size={12} />
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11.5px] text-app-muted">
            {template?.name ?? deck.templateId} · {palette?.name ?? deck.paletteId}
          </p>
          <p className="mt-1 text-[11px] text-app-faint">
            Edited {timeAgo(deck.updatedAt)}
          </p>
        </div>
        <button
          type="button"
          title={confirming ? "Click again to delete" : "Delete carousel"}
          aria-label={confirming ? "Confirm delete" : "Delete carousel"}
          onClick={askDelete}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
            confirming
              ? "bg-red-600 text-white"
              : "text-app-faint opacity-0 hover:bg-red-500/10 hover:text-red-500 group-hover:opacity-100"
          }`}
        >
          <Trash2 size={14} />
        </button>
      </div>
      {confirming && (
        <span className="absolute bottom-14 right-3 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">
          Click trash to delete
        </span>
      )}
    </button>
  );
}

/**
 * /editor home — the signed-in workspace. Shows the user's recent carousels
 * (most recently edited first) so half-finished work can be reopened anytime.
 * Anonymous/local mode keeps the plain create screen.
 */
export function EditorHome() {
  const { authEnabled } = useAppConfig();
  const hydrated = useDeckStore((s) => s.hydrated);
  // Select the stable record and derive the array outside the hook —
  // Object.values() in the selector would create a new array every render
  // and loop forever.
  const decksRecord = useDeckStore((s) => s.decks);

  if (!authEnabled) {
    return <GenerateForm />;
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg text-[13px] text-app-muted">
        <Loader2 size={18} className="mr-2 animate-spin" />
        Loading your carousels…
      </div>
    );
  }

  const sorted = Object.values(decksRecord).sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="min-h-screen bg-app-bg">
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-app-ink px-3 py-1.5 text-[11.5px] font-semibold text-app-ink-fg">
              <Sparkles size={13} />
              Your workspace
            </div>
            <h1 className="font-display text-[30px] font-extrabold tracking-[-0.03em] text-app-text sm:text-[38px]">
              My carousels
            </h1>
            <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-app-muted">
              {sorted.length > 0
                ? "Pick up where you left off — your latest edits are at the top."
                : "Carousels you create are saved here so you can come back and finish them anytime."}
            </p>
          </div>
          <Link
            href="/editor/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-4 py-2.5 text-[13px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
          >
            <Plus size={15} />
            New carousel
          </Link>
        </div>

        {sorted.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-dashed border-app-border bg-app-panel/50 px-6 py-16 text-center">
            <p className="font-display text-lg font-bold text-app-text">
              No carousels yet
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-app-muted">
              Create your first one — from a topic, pasted text or a link — and
              it&apos;ll show up here for you to edit or share anytime.
            </p>
            <Link
              href="/editor/new"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-5 py-2.5 text-[13.5px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
            >
              <Sparkles size={14} />
              Create your first carousel
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {sorted.map((d) => (
              <DeckCard key={d.id} deck={d} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}