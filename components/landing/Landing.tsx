"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Download,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  PencilLine,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthNav } from "@/components/AuthControls";
import { useAppConfig } from "@/components/AppConfig";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import {
  TEMPLATE_CATEGORIES,
  buildSampleDeck,
  getCategory,
  getTemplatesByCategory,
  type TemplateCategoryId,
} from "@/lib/templates";
import { getDimensions, type Deck, type TemplateId } from "@/lib/deck";

function SlideThumb({
  deck,
  index,
  width,
  className,
  style,
}: {
  deck: Deck;
  index: number;
  width: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const slide = deck.slides[index];
  if (!slide) return null;
  const { w, h } = getDimensions(deck.aspect);
  return (
    <div
      className={`shrink-0 overflow-hidden rounded-[10px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] ${className ?? ""}`}
      style={{ width, height: (width * h) / w, ...style }}
    >
      <div
        style={{
          width: w,
          height: h,
          transform: `scale(${width / w})`,
          transformOrigin: "top left",
        }}
      >
        <SlideCanvas deck={deck} slide={slide} index={index} total={deck.slides.length} />
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Describe your idea",
    body: "Type a topic, paste a draft or drop in notes you already wrote. One sentence is enough to start.",
  },
  {
    n: "02",
    title: "AI writes and designs it",
    body: "Gemini structures a hook, value slides and a call to action — then lays them out on a real template. No lorem ipsum, no placeholder art.",
  },
  {
    n: "03",
    title: "Tweak, export, post",
    body: "Click any text to rewrite it, swap colours and fonts, then export PNGs for social posts or a PDF for LinkedIn.",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI that writes like a creator",
    body: "Structured hooks, one idea per slide, highlight words baked in. Generated from a topic or your own long-form content.",
  },
  {
    icon: LayoutTemplate,
    title: "30 templates across 10 categories",
    body: "Listicles, how-tos, stories, comparisons, case studies, product launches, data, explainers, quotes and lead magnets — each with cover, text, list, image, quote and CTA layouts.",
  },
  {
    icon: PencilLine,
    title: "Click to edit, inline",
    body: "Headlines, kickers and body copy are editable right on the canvas. Watch the design update as you type.",
  },
  {
    icon: Palette,
    title: "Your colours and fonts, everywhere",
    body: "Pick a palette or dial in exact hex colours. Switch font pairings. Every slide follows instantly.",
  },
  {
    icon: ImageIcon,
    title: "Photos that fit",
    body: "Upload your own images or search stock photos per slide. Credits are attached automatically.",
  },
  {
    icon: Download,
    title: "Export ready to post",
    body: "Full-resolution 1080px PNGs zipped for Instagram, TikTok, Facebook, Threads and Pinterest, or a single PDF document for LinkedIn. Free exports include a Carouzo watermark; paid plans remove it.",
  },
];

export function Landing() {
  const router = useRouter();
  const { authEnabled } = useAppConfig();
  const [idea, setIdea] = useState("");
  const [templateCategory, setTemplateCategory] =
    useState<TemplateCategoryId>("listicle");
  const sample = useMemo(() => buildSampleDeck("tips-checklist"), []);
  const categoryTemplates = useMemo(
    () => getTemplatesByCategory(templateCategory),
    [templateCategory]
  );
  const templateDecks = useMemo(
    () =>
      Object.fromEntries(
        categoryTemplates.map((t) => [t.id, buildSampleDeck(t.id)])
      ) as Record<TemplateId, Deck>,
    [categoryTemplates]
  );

  function start(e?: React.FormEvent) {
    e?.preventDefault();
    try {
      if (idea.trim().length >= 3) {
        sessionStorage.setItem("carouzo.prompt", idea.trim());
      }
    } catch {
      /* ignore */
    }
    router.push("/editor/new");
  }

  function openTemplate(id: TemplateId) {
    try {
      sessionStorage.setItem("carouzo.template", id);
    } catch {
      /* ignore */
    }
    router.push("/editor/new");
  }

  return (
    <div className="min-h-screen bg-app-bg text-app-text">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-app-border bg-app-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/">
            <Logo size={28} />
          </Link>
          <nav className="hidden items-center gap-7 text-[13px] font-medium text-app-muted md:flex">
            <a href="#how" className="transition hover:text-app-text">
              How it works
            </a>
            <a href="#templates" className="transition hover:text-app-text">
              Templates
            </a>
            <a href="#features" className="transition hover:text-app-text">
              Features
            </a>
            <Link href="/pricing" className="transition hover:text-app-text">
              Pricing
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-9 border-app-border bg-app-panel" />
            <AuthNav />
            <Link
              href="/editor/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-4 py-2 text-[13px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
            >
              Open the editor
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 45% at 50% 0%, var(--app-glow) 0%, transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-16 text-center sm:px-8 sm:pt-24">
          <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full bg-app-ink px-3.5 py-1.5 text-[12px] font-semibold text-app-ink-fg">
            <Sparkles size={13} />
            AI carousel maker for Instagram, TikTok, LinkedIn &amp; more
          </div>
          <h1 className="animate-fade-up font-display mx-auto max-w-4xl text-[42px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[68px]">
            Turn one idea into a{" "}
            <span className="text-app-highlight">swipe-worthy</span> carousel.
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-app-muted sm:text-[18px]">
            Describe a topic or paste something you wrote. Carouzo drafts the
            slides, writes the copy and designs the layout — you click, tweak
            and export in minutes.
          </p>

          <form
            onSubmit={start}
            className="animate-fade-up mx-auto mt-9 flex max-w-2xl items-center gap-2 rounded-2xl border border-app-border bg-app-panel p-2 shadow-[0_30px_80px_-30px_var(--app-shadow-color)] backdrop-blur"
          >
            <Wand2 size={18} className="ml-2.5 shrink-0 text-app-highlight" />
            <input
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. 5 lessons from freelancing"
              className="min-w-0 flex-1 bg-transparent px-1.5 py-2.5 text-[15px] text-app-text outline-none placeholder:text-app-faint"
              aria-label="Describe your carousel idea"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-4 py-2.5 text-[13.5px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A] sm:px-5"
            >
              Create
              <ArrowRight size={15} />
            </button>
          </form>
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-[12px] text-app-faint">
            <span>Try:</span>
            {[
              "5 LinkedIn growth tips",
              "A product launch story",
              "Productivity habits that stick",
            ].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setIdea(s)}
                className="rounded-full border border-app-border px-2.5 py-1 text-app-muted transition hover:border-app-faint hover:text-app-text"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[11.5px] font-medium tracking-[0.02em] text-app-faint">
            {authEnabled
              ? "Free to try · sign in to save your carousels · 4:5, 1:1, 9:16 and 2:3 formats"
              : "Free to try · no signup · 4:5, 1:1, 9:16 and 2:3 formats"}
          </p>

          {/* Fan of sample slides */}
          <div className="relative mt-14 flex items-center justify-center pb-4 sm:mt-16">
            <SlideThumb
              deck={sample}
              index={0}
              width={230}
              className="hidden -rotate-[7deg] translate-y-4 opacity-90 lg:block"
            />
            <SlideThumb
              deck={sample}
              index={1}
              width={250}
              className="-mr-14 hidden -rotate-[3deg] translate-y-1 opacity-95 sm:block"
            />
            <SlideThumb
              deck={sample}
              index={2}
              width={270}
              className="relative z-10"
            />
            <SlideThumb
              deck={sample}
              index={3}
              width={250}
              className="-ml-14 hidden rotate-[3deg] translate-y-1 opacity-95 sm:block"
            />
            <SlideThumb
              deck={sample}
              index={5}
              width={230}
              className="hidden rotate-[7deg] translate-y-4 opacity-90 lg:block"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-app-border bg-app-bg-alt">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-app-highlight">
              How it works
            </div>
            <h2 className="font-display mt-3 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-app-text sm:text-[42px]">
              From blank page to post in three steps.
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.n}
                className="rounded-3xl border border-app-border bg-app-card p-7"
              >
                <div className="font-display text-[13px] font-bold tracking-[0.16em] text-app-highlight">
                  {s.n}
                </div>
                <h3 className="font-display mt-4 text-[20px] font-bold tracking-[-0.02em] text-app-text">
                  {s.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-app-muted">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="border-t border-app-border">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-app-highlight">
                Templates
              </div>
              <h2 className="font-display mt-3 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-app-text sm:text-[42px]">
                Pick a look. The AI fills it in.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-app-muted">
                30 templates across 10 categories — from listicles and how-tos to
                case studies, data and lead magnets. Each one ships with six
                layouts: cover, text, list, image, quote and CTA.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {TEMPLATE_CATEGORIES.map((c) => {
              const active = templateCategory === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  title={c.blurb}
                  onClick={() => setTemplateCategory(c.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition ${
                    active
                      ? "border-app-ink bg-app-ink text-app-ink-fg"
                      : "border-app-border bg-app-panel text-app-muted hover:border-app-faint hover:text-app-text"
                  }`}
                >
                  {c.name}
                  <span
                    className={`rounded-full px-1.5 text-[10.5px] ${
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
          <p className="mt-4 text-[13.5px] text-app-muted">
            {getCategory(templateCategory).blurb}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryTemplates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => openTemplate(t.id)}
                className="group rounded-3xl border border-app-border bg-app-card p-4 text-left transition hover:border-app-highlight/50 hover:bg-app-hover"
              >
                <div className="overflow-hidden rounded-2xl">
                  <SlideThumb
                    deck={templateDecks[t.id]}
                    index={0}
                    width={180}
                    className="mx-auto !shadow-none"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 px-1">
                  <div className="font-display text-[16px] font-bold tracking-[-0.01em] text-app-text">
                    {t.name}
                  </div>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-app-soft text-app-muted transition group-hover:bg-app-accent group-hover:text-app-accent-fg">
                    <ArrowRight size={14} />
                  </span>
                </div>
                <p className="mt-1.5 px-1 text-[13px] leading-relaxed text-app-muted">
                  {t.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-app-border bg-app-bg-alt">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <div className="text-[12px] font-bold uppercase tracking-[0.2em] text-app-highlight">
              Features
            </div>
            <h2 className="font-display mt-3 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-app-text sm:text-[42px]">
              A design studio&apos;s worth of carousel work, minus the studio.
            </h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-3xl border border-app-border bg-app-card p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-highlight/10 text-app-highlight">
                  <f.icon size={19} />
                </div>
                <h3 className="font-display mt-4 text-[17px] font-bold tracking-[-0.01em] text-app-text">
                  {f.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-app-muted">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 pt-6 sm:px-8">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#D7FF3F] px-7 py-14 text-[#0E1014] sm:px-14 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[28px] border-[#0E1014]/10" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-[#0E1014]/5" />
          <div className="relative max-w-2xl">
            <h2 className="font-display text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[50px]">
              Your next carousel is one sentence away.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-[#0E1014]/70">
              Start with a topic or sample deck, edit right on the canvas, and
              post today.{" "}
              {authEnabled
                ? "Free to start, and your carousels sync to your account."
                : "No credit card, no account, no design skills."}
            </p>
            <Link
              href="/editor/new"
              className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-[#0E1014] px-6 py-3.5 text-[14.5px] font-bold text-white transition hover:bg-[#232730]"
            >
              Start creating
              <ArrowRight size={16} className="text-[#D7FF3F]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-app-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-[12.5px] text-app-faint sm:flex-row sm:px-8">
          <Logo size={24} />
          <div className="flex items-center gap-5">
            <Link href="/editor" className="transition hover:text-app-text">
              Editor
            </Link>
            <a href="#templates" className="transition hover:text-app-text">
              Templates
            </a>
            <a href="#features" className="transition hover:text-app-text">
              Features
            </a>
            <Link href="/pricing" className="transition hover:text-app-text">
              Pricing
            </Link>
            <Link href="/privacy" className="transition hover:text-app-text">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-app-text">
              Terms
            </Link>
            <Link href="/refund-policy" className="transition hover:text-app-text">
              Refund policy
            </Link>
          </div>
          <span>Carousels for Instagram, TikTok, LinkedIn, Facebook, Threads &amp; Pinterest.</span>
        </div>
      </footer>
    </div>
  );
}
