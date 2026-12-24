"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, FileText, Lightbulb, Link2, Loader2, Minus, Plus, Sparkles, Wand2 } from "lucide-react";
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
  getTemplate,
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

  const previewRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(0);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const update = () => setPreviewWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const activeTemplate = getTemplate(templateId);
  const activeDeck = previewDecks[templateId];
  const activeCover = activeDeck.slides[0];
  const dims = getDimensions(aspect);
  const canvasWidth = Math.max(
    160,
    Math.min(previewWidth || 300, 320, Math.round((430 * dims.w) / dims.h))
  );
  const canvasHeight = Math.round((canvasWidth * dims.h) / dims.w);
  const canvasScale = canvasWidth / dims.w;
  const platformLabel =
    PLATFORMS.find((p) => p.id === platform)?.label ?? platform;
  const toneLabel = tone
    ? TONES.find((t) => t.id === tone)?.label ?? tone
    : "Auto tone";

  return (
    <div className="min-h-screen bg-app-bg">
      <header className="sticky top-0 z-30 border-b border-app-border/60 bg-app-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8">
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
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 pb-32 pt-7 sm:px-8 lg:pb-16">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
          {/* Left: prompt + settings */}
          <div className="min-w-0">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-app-ink px-3 py-1.5 text-[11.5px] font-semibold text-app-ink-fg">
                <Sparkles size={13} className="text-[#D7FF3F]" />
                AI carousel maker
              </div>
              <h1 className="mt-4 font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.03em] text-app-text sm:text-[42px]">
                What should your next carousel be about?
              </h1>
              <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-app-muted">
                Describe an idea, paste something you wrote, or drop in a link.
                We&apos;ll write the slides, pick a layout and hand you an
                editable carousel.
              </p>
            </div>

            {/* Card 1: idea */}
            <section className="mt-7 rounded-3xl border border-app-border bg-app-panel p-5 shadow-[0_20px_60px_-40px_var(--app-shadow-color)] sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-app-muted">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-app-ink text-[10px] font-bold text-app-ink-fg">
                  1
                </span>
                Your idea
              </div>

              <div className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-app-soft p-1">
                {(
                  [
                    { id: "topic", label: "Topic", Icon: Lightbulb },
                    { id: "text", label: "Paste text", Icon: FileText },
                    { id: "url", label: "Link", Icon: Link2 },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setMode(id);
                      setError(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-[12px] font-semibold transition sm:px-3 sm:text-[12.5px] ${
                      mode === id
                        ? "bg-app-panel text-app-text shadow-sm ring-1 ring-app-border"
                        : "text-app-muted hover:text-app-text"
                    }`}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-3">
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
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter")
                            generate();
                        }}
                        placeholder="https://example.com/your-article"
                        className="w-full rounded-2xl border border-app-border bg-app-input py-4 pl-11 pr-4 text-[14.5px] font-medium text-app-text outline-none transition placeholder:font-normal placeholder:text-app-faint focus:border-app-ink focus:bg-app-panel focus:ring-4 focus:ring-app-ring"
                      />
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-app-muted">
                      Paste a blog post, article or newsletter link. We&apos;ll
                      read the page and turn its strongest ideas into a
                      carousel.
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
                        if ((e.metaKey || e.ctrlKey) && e.key === "Enter")
                          generate();
                      }}
                      placeholder="e.g. Top 5 places to visit in Goa in 10 slides"
                      className="w-full resize-none rounded-2xl border border-app-border bg-app-input px-4 py-3.5 font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-app-text outline-none transition placeholder:font-normal placeholder:text-app-faint focus:border-app-ink focus:bg-app-panel focus:ring-4 focus:ring-app-ring"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                              setSlideCount(
                                Math.min(10, Math.max(4, requested))
                              );
                            }
                          }}
                          className="rounded-full border border-app-border bg-app-panel px-2.5 py-1 text-[11.5px] font-medium text-app-muted transition hover:border-app-faint hover:text-app-text"
                        >
                          {idea}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-app-muted">
                      Mention a slide count and we&apos;ll match it — e.g.
                      &ldquo;Top 5 places to visit in Goa in 10 slides&rdquo;.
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
              </div>
            </section>

            {/* Card 2: template */}
            <section className="mt-4 rounded-3xl border border-app-border bg-app-panel p-5 shadow-[0_20px_60px_-40px_var(--app-shadow-color)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-app-muted">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-app-ink text-[10px] font-bold text-app-ink-fg">
                    2
                  </span>
                  Design
                </div>
                <span className="truncate text-[11.5px] font-semibold text-app-text">
                  {activeTemplate.name}
                </span>
              </div>

              <div className="mt-4 mb-2.5 flex flex-wrap gap-1.5">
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
              <div className="mb-3 text-[12px] text-app-muted">
                {getCategory(templateCategory).blurb}
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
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
                      className={`group relative rounded-2xl border p-2 text-left transition ${
                        active
                          ? "border-app-ink bg-app-panel shadow-md ring-1 ring-app-ink"
                          : "border-app-border bg-app-panel hover:border-app-faint hover:shadow-sm"
                      }`}
                    >
                      {active && (
                        <span className="absolute right-1.5 top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-app-ink text-app-ink-fg shadow-sm">
                          <Check size={12} />
                        </span>
                      )}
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
                        <div className="text-[12px] font-bold text-app-text">
                          {t.name}
                        </div>
                        <div className="text-[10.5px] leading-snug text-app-muted">
                          {t.blurb}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Card 3: platform, format, slides, tone */}
            <section className="mt-4 rounded-3xl border border-app-border bg-app-panel p-5 shadow-[0_20px_60px_-40px_var(--app-shadow-color)] sm:p-6">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-app-muted">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-app-ink text-[10px] font-bold text-app-ink-fg">
                  3
                </span>
                Format &amp; tone
              </div>

              <div className="mt-4 space-y-4">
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
                        {f.format === "Feed"
                          ? f.aspect
                          : `${f.format} ${f.aspect}`}
                      </button>
                    ))}
                    <span className="ml-1 text-[11.5px] text-app-faint">
                      {getFormatLabel(platform, aspect)} ·{" "}
                      {getDimensions(aspect).w} × {getDimensions(aspect).h} px
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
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
                              : "border border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: live preview + generate */}
          <aside className="min-w-0 lg:sticky lg:top-6">
            <div className="relative overflow-hidden rounded-3xl border border-app-border bg-app-panel p-5 shadow-[0_24px_80px_-45px_var(--app-shadow-color)] sm:p-6">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-24 h-52 w-52 rounded-full bg-[#D7FF3F]/25 blur-3xl"
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-app-muted">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#84CC16] opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#84CC16]" />
                    </span>
                    Live preview
                  </span>
                  <span className="rounded-full border border-app-border bg-app-soft px-2.5 py-1 text-[10.5px] font-semibold text-app-muted">
                    {getCategory(templateCategory).name}
                  </span>
                </div>

                <div className="mt-4 rounded-2xl border border-app-border bg-gradient-to-b from-app-soft to-app-bg p-2">
                  <div ref={previewRef} className="flex justify-center overflow-hidden">
                    <div
                      className="overflow-hidden rounded-xl"
                      style={{ width: canvasWidth, height: canvasHeight }}
                    >
                      <div
                        style={{
                          width: dims.w,
                          height: dims.h,
                          transform: `scale(${canvasScale})`,
                          transformOrigin: "top left",
                        }}
                      >
                        <SlideCanvas
                          deck={activeDeck}
                          slide={activeCover}
                          index={0}
                          total={activeDeck.slides.length}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <h2 className="font-display text-[19px] font-extrabold tracking-[-0.01em] text-app-text">
                    {activeTemplate.name}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-app-muted">
                    {activeTemplate.blurb}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[platformLabel, `${slideCount} slides`, toneLabel, getFormatLabel(platform, aspect)].map(
                      (meta) => (
                        <span
                          key={meta}
                          className="rounded-full border border-app-border bg-app-soft px-2.5 py-1 text-[10.5px] font-semibold text-app-muted"
                        >
                          {meta}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {authEnabled && planStatus && !planFailed && (
                  <div className="mt-4 rounded-2xl border border-app-border bg-app-soft/60 px-3.5 py-3">
                    {outOfCredits ? (
                      <p className="text-[12px] leading-relaxed text-app-text">
                        You&apos;ve used all your AI credits.{" "}
                        {planStatus.subscriptionActive ? (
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
                            </Link>
                            .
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
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-app-text">
                            {planStatus.totalRemaining.toLocaleString()} AI
                            credits left
                          </span>
                          <span className="rounded-full border border-app-border bg-app-panel px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-app-muted">
                            {PLAN_LABELS[planStatus.plan]}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-app-muted">
                          {planStatus.plan === "lifetime" &&
                          planStatus.lifetimeCredits > 0
                            ? `${planStatus.lifetimeCredits.toLocaleString()} lifetime pool${
                                planStatus.topupCredits > 0
                                  ? ` + ${planStatus.topupCredits.toLocaleString()} top-up`
                                  : ""
                              }`
                            : `${planStatus.remaining.toLocaleString()} of ${planStatus.limit.toLocaleString()} monthly${
                                planStatus.topupCredits > 0
                                  ? ` + ${planStatus.topupCredits.toLocaleString()} top-up`
                                  : ""
                              }`}{" "}
                          · 1 credit per generation
                        </p>
                      </>
                    )}
                  </div>
                )}

                {error && (
                  <div className="mt-4 hidden rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-500 lg:block">
                    {error}
                  </div>
                )}

                <p className="mt-4 hidden text-center text-[11.5px] text-app-faint lg:block">
                  Uses Google Gemini · takes ~10 seconds · you can edit
                  everything after.
                </p>

                <button
                  type="button"
                  onClick={generate}
                  disabled={!canSubmit}
                  className="mt-3 hidden h-12 w-full items-center justify-center gap-2 rounded-2xl bg-app-ink px-5 text-[14px] font-bold text-app-ink-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 lg:flex"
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
                      <span className="ml-1 rounded-md bg-app-ink-fg/15 px-1.5 py-0.5 text-[10.5px] font-medium text-app-ink-fg/70">
                        ⌘ ↵
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={loading || startingSample}
                  onClick={startSample}
                  className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-app-border bg-app-panel px-4 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover disabled:opacity-40"
                >
                  {startingSample ? "Opening sample…" : "Or start from a sample deck"}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </aside>
        </div>

        <p className="mt-6 text-center text-[12px] text-app-faint">
          {authEnabled
            ? "Carousels are saved to your account and sync across devices."
            : "Carousels are saved in this browser's local storage. Refreshing won't lose your work."}
        </p>
      </main>

      {/* Mobile generate bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-app-border bg-app-panel/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto max-w-xl">
          {error && (
            <div className="mb-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] leading-snug text-red-500">
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={generate}
            disabled={!canSubmit}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-app-ink px-5 text-[14px] font-bold text-app-ink-fg transition disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>{LOADING_LINES[loadingLine]}</span>
              </>
            ) : (
              <>
                <Wand2 size={16} />
                Generate carousel
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
