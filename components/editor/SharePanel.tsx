"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Link2, Loader2 } from "lucide-react";
import { useAppConfig } from "@/components/AppConfig";

/**
 * Editor share control: opt-in public link for a deck.
 * Cloud-mode only (public persistence lives in D1).
 */
export function SharePanel({
  deckId,
  isPublic,
  onToggle,
}: {
  deckId: string;
  isPublic: boolean;
  onToggle: (next: boolean) => void;
}) {
  const { authEnabled } = useAppConfig();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (!authEnabled) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/c/${encodeURIComponent(deckId)}`
      : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  async function toggle(next: boolean) {
    setSaving(true);
    onToggle(next); // optimistic — autosave persists via CloudBridge
    // The debounced autosave handles the PUT; the flag flips immediately in
    // the UI. Mark saving briefly for feedback.
    setTimeout(() => setSaving(false), 500);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Share this carousel"
        aria-label="Share this carousel"
        className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-semibold transition ${
          isPublic
            ? "bg-[#D7FF3F] text-[#0E1014] hover:bg-[#E4FF7A]"
            : "text-app-muted hover:bg-app-hover hover:text-app-text"
        }`}
      >
        <Link2 size={15} />
        Share
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-30 w-80 rounded-2xl border border-app-border bg-app-panel p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-bold text-app-text">Share link</p>
            <label className="flex cursor-pointer items-center">
              <input
                type="checkbox"
                className="sr-only"
                checked={isPublic}
                onChange={(e) => toggle(e.target.checked)}
                disabled={saving}
              />
              <span
                aria-hidden
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                  isPublic ? "bg-[#D7FF3F]" : "bg-app-border-strong"
                }`}
              >
                <span
                  className={`absolute h-4 w-4 rounded-full bg-white shadow transition ${
                    isPublic ? "left-[18px]" : "left-[2px]"
                  }`}
                />
              </span>
            </label>
          </div>

          <p className="mt-2 text-[12px] leading-snug text-app-muted">
            {isPublic
              ? "Anyone with the link can view this carousel. Turn it off to make it private again."
              : "Turn this on to publish a public link you can share anywhere."}
          </p>

          {isPublic && (
            <div className="mt-3 rounded-xl border border-app-border bg-app-bg p-2">
              <div className="flex items-center gap-1.5">
                <p className="min-w-0 flex-1 truncate text-[11.5px] text-app-muted">
                  {shareUrl}
                </p>
                <button
                  type="button"
                  onClick={copyLink}
                  title="Copy link"
                  aria-label="Copy link"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-muted transition hover:bg-app-hover hover:text-app-text"
                >
                  {copied ? <Check size={14} className="text-[#61d345]" /> : <Copy size={14} />}
                </button>
              </div>
              <Link
                href={`/c/${encodeURIComponent(deckId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-app-muted transition hover:text-app-text"
              >
                Open share page <ExternalLink size={11} />
              </Link>
            </div>
          )}

          {saving && (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-app-faint">
              <Loader2 size={11} className="animate-spin" /> Saving…
            </p>
          )}
        </div>
      )}
    </div>
  );
}