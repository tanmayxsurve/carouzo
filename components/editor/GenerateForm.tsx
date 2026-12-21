"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Minus, Plus, Sparkles, Wand2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { useDeckStore } from "@/lib/store";
import {
  PLATFORMS,
  type Platform,
  type Slide,
  type TemplateId,
} from "@/lib/deck";
import { TEMPLATES, buildSampleDeck } from "@/lib/templates";
import {
  TONES,
  deckFromGenerated,
  type GenerateResponse,
} from "@/lib/generation";

const LOADING_LINES = [
  "Finding the strongest hook…",
  "Writing your slides…",
  "Structuring the story…",
  "Choosing photos…",
  "Applying your template…",
];

export function GenerateForm() {
  const router = useRouter();
  const hydrated = useDeckStore((s) => s.hydrated);
  const defaultBrand = useDeckStore((s) => s.defaultBrand);
  const putDeck = useDeckStore((s) => s.putDeck);

  const [mode, setMode] = useState<"topic" | "text">("topic");
  const [topic, setTopic] = useState("");
  const [text, setText] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [slideCount, setSlideCount] = useState(6);
  const [tone, setTone] = useState("");
  const [templateId, setTemplateId] = useState<TemplateId>("bold");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingLine, setLoadingLine] = useState(0);
  const topicRef = useRef<HTMLTextAreaElement>(null);

  // Pick up an idea typed on the landing page.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("carousel.prompt");
      if (saved) {
        setTopic(saved);
        sessionStorage.removeItem("carousel.prompt");
        setTimeout(() => topicRef.current?.focus(), 50);
      }
      const savedTemplate = sessionStorage.getItem("carousel.template");
      if (savedTemplate && TEMPLATES.some((t) => t.id === savedTemplate)) {
        setTemplateId(savedTemplate as TemplateId);
        sessionStorage.removeItem("carousel.template");
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!loading) return;
    setLoadingLine(0);
    const t = setInterval(
      () => setLoadingLine((i) => (i + 1) % LOADING_LINES.length),
      1800
    );
    return () => clearInterval(t);
  }, [loading]);

  const previewDecks = useMemo(
    () => Object.fromEntries(TEMPLATES.map((t) => [t.id, buildSampleDeck(t.id)])),
    []
  );

  const canSubmit =
    hydrated &&
    !loading &&
    (mode === "topic" ? topic.trim().length >= 3 : text.trim().length >= 20);

  async function generate() {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          topic: mode === "topic" ? topic.trim() : undefined,
          text: mode === "text" ? text.trim() : undefined,
          platform,
          slideCount,
          tone: tone || undefined,
          templateId,
        }),
      });
      let data: (GenerateResponse & { message?: string }) | { message?: string };
      try {
        data = await res.json();
      } catch {
        throw new Error("Unexpected response from the server.");
      }
      if (!res.ok) {
        setError(
          (data as { message?: string }).message ??
            "Something went wrong while generating."
        );
        return;
      }
      const ok = data as GenerateResponse;
      const deck = deckFromGenerated(ok.title, ok.slides as Slide[], {
        platform,
        templateId,
        brand: defaultBrand,
      });
      putDeck(deck);
      router.push(`/editor/${deck.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function startSample() {
    const deck = buildSampleDeck(templateId, platform, defaultBrand);
    putDeck(deck);
    router.push(`/editor/${deck.id}`);
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF]">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <Link href="/">
          <Logo size={28} />
        </Link>
        <span className="rounded-full border border-[#E0DCD1] bg-white px-3 py-1.5 text-[11.5px] font-medium text-neutral-500">
          Saved locally · no signup needed
        </span>
      </header>

      <main className="mx-auto max-w-[760px] px-5 pb-20 pt-4 sm:px-8">
        <div className="animate-fade-up">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#0E1014] px-3 py-1.5 text-[11.5px] font-semibold text-[#D7FF3F]">
            <Sparkles size={13} />
            AI carousel maker
          </div>
          <h1 className="font-display text-[32px] font-extrabold leading-[1.08] tracking-[-0.03em] text-neutral-900 sm:text-[42px]">
            What should your next carousel be about?
          </h1>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-neutral-500">
            Describe an idea or paste something you wrote. We&apos;ll write the
            slides, pick a layout and hand you an editable carousel.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-[#E4E0D6] bg-white p-5 shadow-[0_20px_60px_-35px_rgba(20,22,26,0.35)] sm:p-6">
          {/* Mode tabs */}
          <div className="mb-4 flex w-fit items-center rounded-xl bg-[#F1EFEA] p-1">
            {(
              [
                ["topic", "From a topic"],
                ["text", "Paste text"],
              ] as ["topic" | "text", string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                disabled={loading}
                onClick={() => {
                  setMode(id);
                  setError(null);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                  mode === id
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "topic" ? (
            <>
              <textarea
                ref={topicRef}
                value={topic}
                disabled={loading}
                maxLength={300}
                rows={2}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") generate();
                }}
                placeholder="e.g. 5 lessons from my first year freelancing"
                className="w-full resize-none rounded-2xl border border-[#E4E0D6] bg-[#FBFAF7] px-4 py-3.5 font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-neutral-900 outline-none transition placeholder:font-normal placeholder:text-neutral-400 focus:border-[#0E1014] focus:bg-white focus:ring-4 focus:ring-[#0E1014]/5"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  "5 LinkedIn growth tips",
                  "A product launch carousel",
                  "Morning routine for founders",
                  "Mistakes I made freelancing",
                ].map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    disabled={loading}
                    onClick={() => setTopic(idea)}
                    className="rounded-full border border-[#E4E0D6] bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-500 transition hover:border-neutral-400 hover:text-neutral-800"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <textarea
                value={text}
                disabled={loading}
                maxLength={6000}
                rows={7}
                onChange={(e) => {
                  setText(e.target.value);
                  setError(null);
                }}
                placeholder="Paste a post, notes, a newsletter or an article — we'll pull out the strongest ideas and turn them into slides."
                className="w-full resize-y rounded-2xl border border-[#E4E0D6] bg-[#FBFAF7] px-4 py-3.5 text-[14px] leading-relaxed text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#0E1014] focus:bg-white focus:ring-4 focus:ring-[#0E1014]/5"
              />
              <div className="mt-1.5 text-right text-[11px] text-neutral-400">
                {text.length} / 6000
              </div>
            </>
          )}

          {/* Template picker */}
          <div className="mt-5">
            <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-neutral-500">
              Template
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TEMPLATES.map((t) => {
                const active = templateId === t.id;
                const deck = previewDecks[t.id];
                const cover = deck.slides[0];
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setTemplateId(t.id)}
                    className={`group rounded-2xl border p-2 text-left transition ${
                      active
                        ? "border-[#0E1014] bg-[#0E1014] text-white shadow-md"
                        : "border-[#E4E0D6] bg-white hover:border-neutral-400"
                    }`}
                  >
                    <div className="mx-auto h-[135px] w-[108px] overflow-hidden rounded-lg">
                      <div
                        style={{
                          width: 1080,
                          height: 1350,
                          transform: "scale(0.1)",
                          transformOrigin: "top left",
                        }}
                      >
                        <SlideCanvas
                          deck={deck}
                          slide={cover}
                          index={0}
                          total={deck.slides.length}
                        />
                      </div>
                    </div>
                    <div className="mt-2 px-0.5">
                      <div className="text-[12px] font-bold">{t.name}</div>
                      <div
                        className={`text-[10.5px] leading-snug ${
                          active ? "text-white/60" : "text-neutral-500"
                        }`}
                      >
                        {t.blurb}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Options row */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div>
              <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-neutral-500">
                Platform
              </div>
              <div className="flex items-center rounded-xl bg-[#F1EFEA] p-1">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setPlatform(p.id)}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
                      platform === p.id
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-neutral-500">
                Slides
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-[#E4E0D6] bg-white p-1">
                <button
                  type="button"
                  disabled={loading || slideCount <= 4}
                  onClick={() => setSlideCount((n) => Math.max(4, n - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-30"
                  aria-label="Fewer slides"
                >
                  <Minus size={14} />
                </button>
                <span className="w-7 text-center text-[13px] font-bold text-neutral-900">
                  {slideCount}
                </span>
                <button
                  type="button"
                  disabled={loading || slideCount >= 10}
                  onClick={() => setSlideCount((n) => Math.min(10, n + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-30"
                  aria-label="More slides"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-neutral-500">
                Tone
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setTone(t.id)}
                    className={`rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition ${
                      tone === t.id
                        ? "bg-[#0E1014] text-[#D7FF3F]"
                        : "border border-[#E4E0D6] bg-white text-neutral-600 hover:border-neutral-400"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] leading-relaxed text-red-800">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={generate}
            disabled={!canSubmit}
            className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#0E1014] px-5 py-3.5 text-[14px] font-bold text-white transition hover:bg-[#22262f] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin text-[#D7FF3F]" />
                <span>{LOADING_LINES[loadingLine]}</span>
              </>
            ) : (
              <>
                <Wand2 size={17} className="text-[#D7FF3F]" />
                Generate carousel
                <span className="ml-1 hidden rounded-md bg-white/10 px-1.5 py-0.5 text-[10.5px] font-medium text-white/60 sm:inline">
                  ⌘ ↵
                </span>
              </>
            )}
          </button>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 text-[12.5px] text-neutral-500 sm:flex-row">
            <span>
              Uses Google Gemini · takes ~10 seconds · you can edit everything after.
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={startSample}
              className="inline-flex items-center gap-1 font-semibold text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition hover:decoration-neutral-800 disabled:opacity-40"
            >
              Or start from a sample deck
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-[12px] text-neutral-400">
          Carousels are saved in this browser&apos;s local storage. Refreshing
          won&apos;t lose your work.
        </p>
      </main>
    </div>
  );
}
