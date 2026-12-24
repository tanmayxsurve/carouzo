"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { useAppConfig } from "@/components/AppConfig";
import { PLAN_LABELS, type PlanStatus } from "@/lib/plan";
import { useLivePlanStatus, usePlanStore } from "@/lib/plan-store";
import type { Deck, Slide } from "@/lib/deck";

const PRESETS = [
  "More punchy",
  "Friendlier and warm",
  "More professional",
  "Shorter — tighter copy",
  "More actionable",
  "Rewrite completely, keep the meaning",
];

const inputCls =
  "w-full rounded-lg border border-app-border bg-app-input px-3 py-2 text-[13px] text-app-text outline-none transition placeholder:text-app-faint focus:border-app-ink focus:ring-2 focus:ring-app-ring";

/**
 * "AI" inspector tab: rewrite the current slide or the whole carousel with a
 * natural-language instruction. Consumes one monthly AI credit per rewrite.
 */
export function AiPanel({
  deck,
  slide,
  onPatchSlides,
}: {
  deck: Deck;
  slide: Slide;
  onPatchSlides: (slides: Slide[], title?: string) => void;
}) {
  const { authEnabled } = useAppConfig();
  const { status, failed } = useLivePlanStatus();
  const applyUsage = usePlanStore((s) => s.applyUsage);
  const refresh = usePlanStore((s) => s.refresh);
  const [target, setTarget] = useState<"slide" | "deck">("slide");
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(0);
  const outOfCredits = Boolean(status && status.totalRemaining <= 0);
  const creditsLoading = authEnabled && !status && !failed;

  if (!authEnabled) return null;

  async function run() {
    if (loading) return;
    const finalInstruction = instruction.trim();
    if (finalInstruction.length < 2) {
      setError("Tell the AI what to change (at least a word or two).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target,
          slideId: target === "slide" ? slide.id : undefined,
          instruction: finalInstruction,
          deck,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        slides?: Slide[];
        title?: string;
        message?: string;
        usage?: PlanStatus;
      };
      if (data.usage) applyUsage(data.usage);
      if (!res.ok || !Array.isArray(data.slides)) {
        throw new Error(data.message ?? "The AI couldn't rewrite that. Try again.");
      }
      onPatchSlides(data.slides, typeof data.title === "string" ? data.title : undefined);
      setDone((n) => n + 1);
      if (!data.usage) void refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
          Rewrite with AI
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ["slide", "This slide"],
              ["deck", "All slides"],
            ] as ["slide" | "deck", string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              disabled={loading}
              onClick={() => {
                setTarget(id);
                setError(null);
              }}
              className={`rounded-lg px-2.5 py-2 text-[12px] font-semibold transition ${
                target === id
                  ? "bg-app-ink text-app-ink-fg"
                  : "border border-app-border bg-app-panel text-app-muted hover:bg-app-hover hover:text-app-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {target === "deck" && (
        <p className="rounded-lg bg-app-soft px-3 py-2 text-[11.5px] leading-snug text-app-muted">
          Can also switch the topic or slide count — e.g.{" "}
          <span className="font-medium text-app-text">
            &ldquo;Top 5 places to visit in Goa in 10 slides&rdquo;
          </span>
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={loading}
            onClick={() => {
              setInstruction(p);
              setError(null);
            }}
            className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${
              instruction === p
                ? "border-app-ink bg-app-ink text-app-ink-fg"
                : "border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div>
        <textarea
          value={instruction}
          disabled={loading}
          maxLength={500}
          rows={3}
          onChange={(e) => {
            setInstruction(e.target.value);
            setError(null);
          }}
          placeholder={`e.g. ${
            target === "slide"
              ? "make this slide sound more urgent and scroll-stopping"
              : "Top 5 places to visit in Goa in 10 slides"
          }`}
          className={`${inputCls} resize-none leading-relaxed`}
        />
        <div className="mt-1 text-right text-[11px] text-app-faint">
          {instruction.length} / 500
        </div>
      </div>

      <button
        type="button"
        disabled={loading || instruction.trim().length < 2 || outOfCredits}
        onClick={run}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#D7FF3F] px-4 text-[13px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A] disabled:opacity-50"
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : <Wand2 size={15} />}
        {loading
          ? "Rewriting…"
          : outOfCredits
            ? "No AI credits left"
            : `Rewrite ${target === "slide" ? "this slide" : "all slides"}`}
      </button>

      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[12px] leading-snug text-red-500">
          {error}
        </p>
      )}
      {done > 0 && !error && (
        <p className="flex items-center gap-1.5 text-[12px] text-app-muted">
          <Sparkles size={12} className="text-[#D7FF3F]" />
          Done — edits are applied to the canvas and saved automatically.
        </p>
      )}
      {creditsLoading ? (
        <p className="text-[11px] leading-snug text-app-faint">
          Checking AI credits…
        </p>
      ) : status && !failed ? (
        outOfCredits ? (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[12px] leading-snug text-red-500">
            You&apos;ve used all your AI credits.{" "}
            {status.subscriptionActive ? (
              <>
                <Link
                  href="/pricing#topups"
                  className="font-semibold underline underline-offset-2"
                >
                  Top up credits
                </Link>{" "}
                or{" "}
                <Link
                  href="/pricing"
                  className="font-semibold underline underline-offset-2"
                >
                  upgrade your plan
                </Link>{" "}
                to keep going.
              </>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className="font-semibold underline underline-offset-2"
                >
                  Upgrade your plan
                </Link>{" "}
                to keep going.
              </>
            )}
          </p>
        ) : (
          <p className="text-[11px] leading-snug text-app-faint">
            <span
              className={
                status.totalRemaining <=
                Math.max(1, Math.ceil(status.limit * 0.1))
                  ? "font-semibold text-red-500"
                  : "font-semibold text-app-muted"
              }
            >
              {status.totalRemaining.toLocaleString()} AI credits left
            </span>{" "}
            {status.plan === "lifetime" && status.lifetimeCredits > 0
              ? `(${status.lifetimeCredits.toLocaleString()} lifetime pool${
                  status.topupCredits > 0
                    ? ` + ${status.topupCredits.toLocaleString()} top-up`
                    : ""
                })`
              : `(${status.remaining.toLocaleString()} of ${
                  status.limit.toLocaleString()
                } monthly${
                  status.topupCredits > 0
                    ? ` + ${status.topupCredits.toLocaleString()} top-up`
                    : ""
                })`}{" "}
            · each rewrite uses 1 credit · {PLAN_LABELS[status.plan]}
          </p>
        )
      ) : (
        <p className="text-[11px] leading-snug text-app-faint">
          Uses 1 of your monthly AI credits per rewrite.
        </p>
      )}
    </div>
  );
}