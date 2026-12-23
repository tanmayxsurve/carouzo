"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lightbulb, Link2, Loader2, Minus, Plus, Sparkles, Wand2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthUserButton } from "@/components/AuthControls";
import { useAppConfig } from "@/components/AppConfig";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { useDeckStore } from "@/lib/store";
import { saveDeckCloud } from "@/lib/upload";
import { PLAN_LABELS, type PlanStatus } from "@/lib/plan";
import { useLivePlanStatus, usePlanStore } from "@/lib/plan-store";
import {
  PLATFORMS,
  getDefaultAspect,
  getDimensions,
  getFormatLabel,
  getPlatformFormats,
  isAspectSupported,
  type Aspect,
  type Platform,
  type Slide,
  type TemplateId,
} from "@/lib/deck";
import {
  TEMPLATE_CATEGORIES,
  TEMPLATES,
  buildSampleDeck,
  getCategory,
  getTemplatesByCategory,
  type TemplateCategoryId,
} from "@/lib/templates";
import {
  TONES,
  analyzeTopicPrompt,
  deckFromGenerated,
  parseRequestedSlideCount,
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
  const { authEnabled } = useAppConfig();
  const { status: planStatus, failed: planFailed } = useLivePlanStatus();
  const applyUsage = usePlanStore((s) => s.applyUsage);
  const refreshPlan = usePlanStore((s) => s.refresh);
  const outOfCredits = Boolean(
    authEnabled && planStatus && planStatus.totalRemaining <= 0
  );
  const hydrated = useDeckStore((s) => s.hydrated);
  const defaultBrand = useDeckStore((s) => s.defaultBrand);
  const putDeck = useDeckStore((s) => s.putDeck);

  const [mode, setMode] = useState<"topic" | "text" | "url">("topic");
  const [topic, setTopic] = useState("");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [aspect, setAspect] = useState<Aspect>("4:5");
  const [slideCount, setSlideCount] = useState(6);
  const [tone, setTone] = useState("");
  const [templateId, setTemplateId] = useState<TemplateId>("tips-checklist");
  const [templateCategory, setTemplateCategory] =
    useState<TemplateCategoryId>("listicle");
  const [loading, setLoading] = useState(false);
  const [startingSample, setStartingSample] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingLine, setLoadingLine] = useState(0);
  const topicRef = useRef<HTMLTextAreaElement>(null);

  // Pick up an idea typed on the landing page.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("carouzo.prompt");
      if (saved) {
        setTopic(saved);
        const requested = parseRequestedSlideCount(saved);
        if (requested !== null) {
          setSlideCount(Math.min(10, Math.max(4, requested)));
        }
        sessionStorage.removeItem("carouzo.prompt");
        setTimeout(() => topicRef.current?.focus(), 50);
      }
      const savedTemplate = sessionStorage.getItem("carouzo.template");
      if (savedTemplate) {
        const match = TEMPLATES.find((t) => t.id === savedTemplate);
        if (match) {
          setTemplateId(match.id);
          setTemplateCategory(match.category);
        }
        sessionStorage.removeItem("carouzo.template");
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
    () =>
      Object.fromEntries(
        TEMPLATES.map((t) => [t.id, buildSampleDeck(t.id, platform, undefined, aspect)])
      ),
    [platform, aspect]
  );

  const topicAnalysis = useMemo(() => analyzeTopicPrompt(topic), [topic]);

  const selectTemplateCategory = (id: TemplateCategoryId) => {
    setTemplateCategory(id);
    const list = getTemplatesByCategory(id);
    if (list.length > 0 && !list.some((t) => t.id === templateId)) {
      setTemplateId(list[0].id);
    }
  };

  const selectPlatform = (next: Platform) => {
    setPlatform(next);
    if (!isAspectSupported(next, aspect)) {
      setAspect(getDefaultAspect(next));
    }
    setError(null);
  };

  // Helpful nudge when the prompt asks for a list that won't fit the slide count.
  const suggestion = useMemo(() => {
    if (mode !== "topic" || topic.trim().length < 3) return null;
    const { requestedSlides, listCount, listNoun, recommendedSlides } =
      topicAnalysis;
    const noun = listNoun ?? "items";
    const target = recommendedSlides;
    if (requestedSlides !== null && requestedSlides < 4) {
      const listHint =
        listCount && listCount >= 2 && target && target >= 4 && target <= 10
          ? target > 4
            ? ` For ${listCount} ${noun}, ${target} slides works best (cover + ${listCount} + CTA).`
            : ` For ${listCount} ${noun}, ${target} slides is the minimum.`
          : "";
      return {
        text: `${requestedSlides} slide${requestedSlides === 1 ? "" : "s"} isn't enough for a carousel — the minimum is 4, so we set it to 4.${listHint}`,
        target: target ?? 4,
      };
    }
    if (
      listCount &&
      listCount >= 2 &&
      target &&
      slideCount < target &&
      slideCount >= 4
    ) {
      const text =
        listCount + 2 <= 10
          ? `${slideCount} slides is tight for ${listCount} ${noun} — ${target} slides gives each one its own slide (cover + ${listCount} + CTA). With fewer, they'll be grouped together.`
          : `${slideCount} slides is tight for ${listCount} ${noun} — use the max of ${target} slides to fit them all in.`;
      return { text, target };
    }
    return null;
  }, [mode, topic, topicAnalysis, slideCount]);

  const canSubmit =
    hydrated &&
    !loading &&
    !outOfCredits &&
    (mode === "topic"
      ? topic.trim().length >= 3
      : mode === "text"
        ? text.trim().length >= 20
        : url.trim().length >= 8 && /^https?:\/\//i.test(url.trim()));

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
          url: mode === "url" ? url.trim() : undefined,
          platform,
          aspect,
          slideCount,
          tone: tone || undefined,
          templateId,
        }),
      });
      let data:
        | (GenerateResponse & { message?: string })
        | { message?: string; usage?: PlanStatus };
      try {
        data = await res.json();
      } catch {
        throw new Error("Unexpected response from the server.");
      }
      if (data.usage) applyUsage(data.usage);
      if (!res.ok) {
        setError(
          (data as { message?: string }).message ??
            "Something went wrong while generating."
        );
        return;
      }
      const ok = data as GenerateResponse;
      if (!ok.usage) void refreshPlan();
      const deck = deckFromGenerated(ok.title, ok.slides as Slide[], {
        platform,
        aspect,
        templateId,
        brand: defaultBrand,
      });
      if (authEnabled) {
        await saveDeckCloud(deck);
      }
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

  async function startSample() {
    if (startingSample) return;
    setError(null);
    setStartingSample(true);
    const deck = buildSampleDeck(templateId, platform, defaultBrand, aspect);
    try {
      if (authEnabled) await saveDeckCloud(deck);
      putDeck(deck);
      router.push(`/editor/${deck.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start the sample deck."
      );
    } finally {
      setStartingSample(false);
    }
  }

  return (
    <div className="min-h-screen bg-app-bg">
      <header className="flex h-16 items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="text-app-text">
          <Logo size={28} />
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-app-border bg-app-panel px-3 py-1.5 text-[11.5px] font-medium text-app-muted sm:inline">
            {authEnabled
              ? "Saved to your account"
              : "Saved locally · no signup needed"}
          </span>
          <ThemeToggle />
          <AuthUserButton />
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-5 pb-20 pt-4 sm:px-8">
        <div className="animate-fade-up">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-app-ink px-3 py-1.5 text-[11.5px] font-semibold text-app-ink-fg">
            <Sparkles size={13} />
            AI carousel maker
          </div>
          <h1 className="font-display text-[32px] font-extrabold leading-[1.08] tracking-[-0.03em] text-app-text sm:text-[42px]">
            What should your next carousel be about?
          </h1>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-app-muted">
            Describe an idea, paste something you wrote, or drop in a link.
            We&apos;ll write the slides, pick a layout and hand you an editable
            carousel.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-app-border bg-app-panel p-5 shadow-[0_20px_60px_-35px_var(--app-shadow-color)] sm:p-6">
          {/* Mode tabs */}
          <div className="mb-4 flex w-fit items-center rounded-xl bg-app-soft p-1">
            {(
              [
                ["topic", "From a topic"],
                ["text", "Paste text"],
                ["url", "From a link"],
              ] as ["topic" | "text" | "url", string][]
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
                    ? "bg-app-panel text-app-text shadow-sm"
                    : "text-app-muted hover:text-app-text"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "url" ? (
            <>
              <div className="relative">
                <Link2
                  size={16}
                  className="pointer-events-none absolute left-4 top-4 text-app-faint"
                />
                <input
                  type="url"
                  value={url}
                  disabled={loading}
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={2000}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") generate();
                  }}
                  placeholder="https://example.com/your-article"
                  className="w-full rounded-2xl border border-app-border bg-app-input py-4 pl-11 pr-4 text-[14.5px] font-medium text-app-text outline-none transition placeholder:font-normal placeholder:text-app-faint focus:border-app-ink focus:bg-app-panel focus:ring-4 focus:ring-app-ring"
                />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-app-muted">
                Paste a blog post, article or newsletter link. We&apos;ll read
                the page and turn its strongest ideas into a carousel.
              </p>
            </>
          ) : mode === "topic" ? (
            <>
              <textarea
                ref={topicRef}
                value={topic}
                disabled={loading}
                maxLength={300}
                rows={2}
                onChange={(e) => {
                  const value = e.target.value;
                  setTopic(value);
                  setError(null);
                  const requested = parseRequestedSlideCount(value);
                  if (requested !== null) {
                    setSlideCount(Math.min(10, Math.max(4, requested)));
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") generate();
                }}
                placeholder="e.g. Top 5 places to visit in Goa in 10 slides"
                className="w-full resize-none rounded-2xl border border-app-border bg-app-input px-4 py-3.5 font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-app-text outline-none transition placeholder:font-normal placeholder:text-app-faint focus:border-app-ink focus:bg-app-panel focus:ring-4 focus:ring-app-ring"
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
                    onClick={() => {
                      setTopic(idea);
                      const requested = parseRequestedSlideCount(idea);
                      if (requested !== null) {
                        setSlideCount(Math.min(10, Math.max(4, requested)));
                      }
                    }}
                    className="rounded-full border border-app-border bg-app-panel px-2.5 py-1 text-[11.5px] font-medium text-app-muted transition hover:border-app-faint hover:text-app-text"
                  >
                    {idea}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-app-muted">
                Mention a slide count and we&apos;ll match it — e.g. &ldquo;Top 5
                places to visit in Goa in 10 slides&rdquo;.
              </p>
              {suggestion && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-app-border bg-app-soft px-3.5 py-2.5 text-[12.5px] leading-snug text-app-text">
                  <span className="flex min-w-0 flex-1 items-start gap-2">
                    <Lightbulb
                      size={14}
                      className="mt-0.5 shrink-0 text-app-muted"
                    />
                    <span>{suggestion.text}</span>
                  </span>
                  {slideCount !== suggestion.target && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setSlideCount(suggestion.target);
                        setError(null);
                      }}
                      className="shrink-0 rounded-lg bg-app-ink px-2.5 py-1.5 text-[11.5px] font-bold text-app-ink-fg transition hover:opacity-90 disabled:opacity-50"
                    >
                      Use {suggestion.target} slides
                    </button>
                  )}
                </div>
              )}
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
                className="w-full resize-y rounded-2xl border border-app-border bg-app-input px-4 py-3.5 text-[14px] leading-relaxed text-app-text outline-none transition placeholder:text-app-faint focus:border-app-ink focus:bg-app-panel focus:ring-4 focus:ring-app-ring"
              />
              <div className="mt-1.5 text-right text-[11px] text-app-faint">
                {text.length} / 6000
              </div>
            </>
          )}

          {/* Template picker */}
          <div className="mt-5">
            <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
              Template
            </div>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {TEMPLATE_CATEGORIES.map((c) => {
                const active = templateCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={loading}
                    title={c.blurb}
                    onClick={() => selectTemplateCategory(c.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
                      active
                        ? "border-app-ink bg-app-ink text-app-ink-fg"
                        : "border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
                    }`}
                  >
                    {c.name}
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        active
                          ? "bg-app-ink-fg/15 text-app-ink-fg"
                          : "bg-app-soft text-app-faint"
                      }`}
                    >
                      {getTemplatesByCategory(c.id).length}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mb-2 text-[11.5px] text-app-muted">
              {getCategory(templateCategory).blurb}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {getTemplatesByCategory(templateCategory).map((t) => {
                const active = templateId === t.id;
                const deck = previewDecks[t.id];
                const cover = deck.slides[0];
                const { w: pw, h: ph } = getDimensions(aspect);
                const pScale = Math.min(108 / pw, 135 / ph);
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setTemplateId(t.id)}
                    className={`group rounded-2xl border p-2 text-left transition ${
                      active
                        ? "border-app-ink bg-app-ink text-app-ink-fg shadow-md"
                        : "border-app-border bg-app-panel hover:border-app-faint"
                    }`}
                  >
                    <div className="mx-auto flex h-[135px] w-[108px] items-center justify-center overflow-hidden rounded-lg bg-app-soft/60">
                      <div
                        style={{
                          width: pw * pScale,
                          height: ph * pScale,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: pw,
                            height: ph,
                            transform: `scale(${pScale})`,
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
                    </div>
                    <div className="mt-2 px-0.5">
                      <div className="text-[12px] font-bold">{t.name}</div>
                      <div
                        className={`text-[10.5px] leading-snug ${
                          active ? "text-app-ink-fg/65" : "text-app-muted"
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
          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
                Platform
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={loading}
                    onClick={() => selectPlatform(p.id)}
                    className={`rounded-xl border px-2 py-2 text-[12px] font-semibold transition ${
                      platform === p.id
                        ? "border-app-ink bg-app-ink text-app-ink-fg shadow-sm"
                        : "border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
                Format
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {getPlatformFormats(platform).map((f) => (
                  <button
                    key={f.aspect}
                    type="button"
                    disabled={loading}
                    onClick={() => setAspect(f.aspect)}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
                      aspect === f.aspect
                        ? "bg-app-ink text-app-ink-fg"
                        : "border border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
                    }`}
                  >
                    {f.format === "Feed" ? f.aspect : `${f.format} ${f.aspect}`}
                  </button>
                ))}
                <span className="ml-1 text-[11.5px] text-app-faint">
                  {getFormatLabel(platform, aspect)} ·{" "}
                  {getDimensions(aspect).w} × {getDimensions(aspect).h} px
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <div>
                <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
                  Slides
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-app-border bg-app-panel p-1">
                  <button
                    type="button"
                    disabled={loading || slideCount <= 4}
                    onClick={() => setSlideCount((n) => Math.max(4, n - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-app-text transition hover:bg-app-hover disabled:opacity-30"
                    aria-label="Fewer slides"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-7 text-center text-[13px] font-bold text-app-text">
                    {slideCount}
                  </span>
                  <button
                    type="button"
                    disabled={loading || slideCount >= 10}
                    onClick={() => setSlideCount((n) => Math.min(10, n + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-app-text transition hover:bg-app-hover disabled:opacity-30"
                    aria-label="More slides"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.13em] text-app-muted">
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
                          ? "bg-app-ink text-app-ink-fg"
                          : "border border-app-border bg-app-panel text-app-muted hover:border-app-faint"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[12.5px] leading-relaxed text-red-500">
              {error}
            </div>
          )}

          {authEnabled && planStatus && !planFailed && (
            <p className="mt-4 text-center text-[12px] leading-relaxed text-app-muted">
              {outOfCredits ? (
                <>
                  You&apos;ve used all your AI credits.{" "}
                  <Link
                    href="/pricing#topups"
                    className="font-semibold text-app-text underline underline-offset-2"
                  >
                    Top up credits
                  </Link>{" "}
                  or{" "}
                  <Link
                    href="/pricing"
                    className="font-semibold text-app-text underline underline-offset-2"
                  >
                    upgrade your plan
                  </Link>
                  .
                </>
              ) : (
                <>
                  <span className="font-semibold text-app-text">
                    {planStatus.totalRemaining.toLocaleString()} AI credits left
                  </span>{" "}
                  {planStatus.plan === "lifetime" &&
                  planStatus.lifetimeCredits > 0
                    ? `(${planStatus.lifetimeCredits.toLocaleString()} lifetime pool${
                        planStatus.topupCredits > 0
                          ? ` + ${planStatus.topupCredits.toLocaleString()} top-up`
                          : ""
                      })`
                    : `(${planStatus.remaining.toLocaleString()} of ${
                        planStatus.limit.toLocaleString()
                      } monthly${
                        planStatus.topupCredits > 0
                          ? ` + ${planStatus.topupCredits.toLocaleString()} top-up`
                          : ""
                      })`}{" "}
                  · generating uses 1 credit ·{" "}
                  {PLAN_LABELS[planStatus.plan]}
                </>
              )}
            </p>
          )}

          <button
            type="button"
            onClick={generate}
            disabled={!canSubmit}
            className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-app-ink px-5 py-3.5 text-[14px] font-bold text-app-ink-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>{LOADING_LINES[loadingLine]}</span>
              </>
            ) : (
              <>
                <Wand2 size={17} />
                Generate carousel
                <span className="ml-1 hidden rounded-md bg-app-ink-fg/15 px-1.5 py-0.5 text-[10.5px] font-medium text-app-ink-fg/70 sm:inline">
                  ⌘ ↵
                </span>
              </>
            )}
          </button>

          <div className="mt-4 flex flex-col items-center justify-between gap-2 text-[12.5px] text-app-muted sm:flex-row">
            <span>
              Uses Google Gemini · takes ~10 seconds · you can edit everything after.
            </span>
            <button
              type="button"
              disabled={loading || startingSample}
              onClick={startSample}
              className="inline-flex items-center gap-1 font-semibold text-app-text underline decoration-app-faint underline-offset-4 transition hover:decoration-app-text disabled:opacity-40"
            >
              {startingSample ? "Opening sample…" : "Or start from a sample deck"}
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-[12px] text-app-faint">
          {authEnabled
            ? "Carousels are saved to your account and sync across devices."
            : "Carousels are saved in this browser's local storage. Refreshing won't lose your work."}
        </p>
      </main>
    </div>
  );
}
