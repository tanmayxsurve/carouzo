"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Download,
  Eye,
  FileImage,
  FileText,
  Loader2,
  Plus,
  Redo2,
  SlidersHorizontal,
  Undo2,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AuthUserButton } from "@/components/AuthControls";
import { useAppConfig } from "@/components/AppConfig";
import { useDeckStore } from "@/lib/store";
import { useLivePlanStatus, usePlanStore } from "@/lib/plan-store";
import { CreditBadge } from "./CreditBadge";
import { SharePanel } from "./SharePanel";
import {
  PLATFORMS,
  addSlide,
  duplicateSlide,
  getAspectHint,
  getDefaultAspect,
  getFormatLabel,
  getPalette,
  getPlatform,
  isAspectSupported,
  moveSlide,
  patchSlide,
  removeSlide,
  type Aspect,
  type Brand,
  type Deck,
  type Platform,
  type Slide,
  type TemplateId,
} from "@/lib/deck";
import { getTemplate } from "@/lib/templates";
import {
  exportDeckAsPdf,
  exportDeckAsPngZip,
  type ExportProgress,
} from "@/lib/export";
import type { EditableField } from "@/components/slides/shared";
import { SlideList } from "./SlideList";
import { CanvasStage } from "./CanvasStage";
import { Inspector } from "./Inspector";
import { PreviewModal } from "./PreviewModal";

export function Editor({ deckId }: { deckId: string }) {
  const { authEnabled } = useAppConfig();
  const { status: planStatus } = useLivePlanStatus();
  const refreshPlan = usePlanStore((s) => s.refresh);
  const hydrated = useDeckStore((s) => s.hydrated);
  const deck = useDeckStore((s) => s.decks[deckId]);
  const pastLen = useDeckStore((s) => s.past.length);
  const futureLen = useDeckStore((s) => s.future.length);
  const mutate = useDeckStore((s) => s.mutate);
  const mutateWithResult = useDeckStore((s) => s.mutateWithResult);
  const openDeck = useDeckStore((s) => s.openDeck);
  const undo = useDeckStore((s) => s.undo);
  const redo = useDeckStore((s) => s.redo);
  const setDefaultBrand = useDeckStore((s) => s.setDefaultBrand);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [exportMenu, setExportMenu] = useState(false);
  const [exportState, setExportState] = useState<{
    kind: "png" | "pdf";
    progress: ExportProgress;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cloudLookupDone, setCloudLookupDone] = useState<string | null>(null);

  useEffect(() => {
    openDeck(deckId);
  }, [deckId, openDeck]);

  // Direct visits / refreshes in cloud mode: fetch a deck that isn't in the
  // bridge's list yet (e.g. created in another tab).
  useEffect(() => {
    if (!authEnabled || !hydrated || deck) return;
    if (cloudLookupDone === deckId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/decks/${encodeURIComponent(deckId)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { deck?: Deck };
          if (!cancelled && data.deck) {
            useDeckStore.getState().putDeck(data.deck);
          }
        }
      } catch (err) {
        console.error("Could not load carousel:", err);
      } finally {
        if (!cancelled) setCloudLookupDone(deckId);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authEnabled, hydrated, deck, deckId, cloudLookupDone]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const selectedIndex = useMemo(() => {
    if (!deck) return 0;
    const i = deck.slides.findIndex((s) => s.id === selectedId);
    return i >= 0 ? i : 0;
  }, [deck, selectedId]);

  const patchSelected = useCallback(
    (patch: Partial<Slide>, historyKey?: string) => {
      const id = deck?.slides[selectedIndex]?.id;
      if (!id) return;
      mutate(deckId, (d) => patchSlide(d, id, patch), historyKey);
    },
    [deck, deckId, mutate, selectedIndex]
  );

  const commitField = useCallback(
    (field: EditableField, value: string) => {
      const id = deck?.slides[selectedIndex]?.id;
      if (!id) return;
      mutate(
        deckId,
        (d) => patchSlide(d, id, { [field]: value }),
        `text:${id}:${field}`
      );
    },
    [deck, deckId, mutate, selectedIndex]
  );

  const cloudLookupResolved = !authEnabled || Boolean(deck) || cloudLookupDone === deckId;
  if (!hydrated || !cloudLookupResolved) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app-bg text-[13px] text-app-muted">
        <Loader2 size={18} className="mr-2 animate-spin" />
        Loading your carousels…
      </div>
    );
  }

  if (!deck) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-app-bg px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-app-ink text-app-ink-fg">
          <LogoMark size={30} />
        </div>
        <h1 className="font-display text-xl font-bold text-app-text">
          Carousel not found
        </h1>
        <p className="max-w-sm text-[13px] leading-relaxed text-app-muted">
          {authEnabled
            ? "This carousel isn't in your account, or it was deleted. Create a new one to get started."
            : "Saved carousels live in this browser's local storage. Create a new one to get started."}
        </p>
        <Link
          href="/editor"
          className="mt-2 rounded-xl bg-app-ink px-4 py-2.5 text-[13px] font-semibold text-app-ink-fg transition hover:opacity-90"
        >
          Create a carousel
        </Link>
      </div>
    );
  }

  const slide = deck.slides[selectedIndex];
  const total = deck.slides.length;
  if (!slide) return null;

  const platformInfo = getPlatform(deck.platform);

  // ---- deck-level mutations ------------------------------------------------
  const patchDeck = (patch: Partial<Deck>, historyKey?: string) =>
    mutate(deckId, (d) => ({ ...d, ...patch }), historyKey);

  const setPlatform = (id: Platform) => {
    if (id === deck.platform) return;
    const aspect = isAspectSupported(id, deck.aspect)
      ? deck.aspect
      : getDefaultAspect(id);
    patchDeck({ platform: id, aspect });
  };

  const switchTemplate = (id: TemplateId) => {
    const tpl = getTemplate(id);
    mutate(deckId, (d) => ({
      ...d,
      templateId: tpl.id,
      paletteId: tpl.defaultPaletteId,
      palette: getPalette(tpl.defaultPaletteId),
      fontPairId: tpl.defaultFontPairId,
    }));
  };

  const setBrand = (brand: Brand) => {
    setDefaultBrand(brand);
    mutate(deckId, (d) => ({ ...d, brand: { ...brand } }), "brand");
  };

  // ---- slide list actions ----------------------------------------------------
  const handleAdd = (layout: Slide["layout"]) => {
    const newId = mutateWithResult(deckId, (d) => addSlide(d, layout, slide.id));
    if (newId) setSelectedId(newId);
  };

  const handleDuplicate = (id: string) => {
    const newId = mutateWithResult(deckId, (d) => duplicateSlide(d, id));
    if (newId) setSelectedId(newId);
  };

  const handleRemove = (id: string) => {
    if (deck.slides.length <= 1) return;
    const idx = deck.slides.findIndex((s) => s.id === id);
    const remaining = deck.slides.filter((s) => s.id !== id);
    mutate(deckId, (d) => removeSlide(d, id).deck);
    const next = remaining[Math.min(idx, remaining.length - 1)];
    if (next) setSelectedId(next.id);
  };

  const handleMove = (id: string, dir: -1 | 1) => {
    mutate(deckId, (d) => moveSlide(d, id, dir));
  };

  // ---- export ---------------------------------------------------------------
  const runExport = async (kind: "png" | "pdf") => {
    if (exportState) return;
    setExportMenu(false);
    const onProgress = (progress: ExportProgress) =>
      setExportState({ kind, progress });
    onProgress({ current: 0, total, label: "Preparing export…" });
    try {
      // Refresh plan status at export time; default to watermark unless an
      // active paid plan is confirmed (fail closed for free/offline users).
      if (authEnabled) await refreshPlan();
      const isPaid =
        authEnabled &&
        usePlanStore.getState().status?.subscriptionActive === true;
      const watermark = !isPaid;
      if (kind === "png") {
        await exportDeckAsPngZip(deck, onProgress, watermark);
      } else {
        await exportDeckAsPdf(deck, onProgress, watermark);
      }
      setToast(kind === "png" ? "PNG zip downloaded" : "PDF downloaded");
    } catch (err) {
      console.error(err);
      setToast("Export failed. Please try again.");
    } finally {
      setExportState(null);
    }
  };

  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden bg-app-bg">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-app-border bg-app-panel px-3">
        <Link
          href="/"
          title="Back to home"
          className="flex shrink-0 items-center gap-2 rounded-lg px-1.5 py-1.5 text-app-text transition hover:bg-app-hover"
        >
          <LogoMark size={26} />
        </Link>

        <input
          value={deck.title}
          maxLength={80}
          onChange={(e) =>
            patchDeck({ title: e.target.value }, "deck-title")
          }
          aria-label="Carousel title"
          className="hidden w-40 shrink-0 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-[13.5px] font-semibold text-app-text outline-none transition hover:bg-app-hover focus:border-app-border-strong focus:bg-app-input md:block xl:w-72"
        />

        <div className="mx-1 hidden h-5 w-px bg-app-border md:block" />

        <div className="hidden md:block">
          <select
            aria-label="Platform"
            value={deck.platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            className="h-9 cursor-pointer rounded-lg border border-app-border bg-app-panel px-2.5 text-[12px] font-semibold text-app-text outline-none transition hover:bg-app-hover focus:border-app-ink"
          >
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="hidden lg:block">
          <Segmented
            options={platformInfo.formats.map((f) => ({
              id: f.aspect,
              label: f.format === "Feed" ? f.aspect : `${f.format} ${f.aspect}`,
              title: `${f.format} · ${getAspectHint(f.aspect)}`,
            }))}
            value={deck.aspect}
            onChange={(id) => patchDeck({ aspect: id as Aspect })}
            title={`${getFormatLabel(deck.platform, deck.aspect)} · ${getAspectHint(deck.aspect)}`}
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <CreditBadge className="hidden md:inline-flex" />
          <ThemeToggle className="border-transparent bg-transparent" />
          <SharePanel
            deckId={deck.id}
            isPublic={Boolean(deck.is_public)}
            onToggle={(v) => patchDeck({ is_public: v }, "share")}
          />
          <AuthUserButton />
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            onClick={undo}
            disabled={pastLen === 0}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition hover:bg-app-hover hover:text-app-text disabled:opacity-30"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            onClick={redo}
            disabled={futureLen === 0}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-app-muted transition hover:bg-app-hover hover:text-app-text disabled:opacity-30"
          >
            <Redo2 size={16} />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Edit slide"
            className="flex items-center gap-1.5 rounded-lg border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover lg:hidden"
          >
            <SlidersHorizontal size={14} />
            <span className="hidden sm:inline">Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setPreview(true)}
            aria-label="Preview"
            className="flex items-center gap-1.5 rounded-lg border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover"
          >
            <Eye size={14} />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenu((v) => !v)}
              disabled={!!exportState}
              className="flex items-center gap-1.5 rounded-lg bg-app-ink px-3.5 py-2 text-[12.5px] font-semibold text-app-ink-fg transition hover:opacity-90 disabled:opacity-70"
            >
              {exportState ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              {exportState ? "Exporting…" : "Export"}
              {!exportState && <ChevronDown size={13} className="opacity-70" />}
            </button>
            {exportMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setExportMenu(false)}
                />
                <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-2xl border border-app-border bg-app-panel p-1.5 shadow-2xl">
                  <ExportOption
                    icon={<FileImage size={17} />}
                    title="Download PNG images (.zip)"
                    sub="Best for Instagram, TikTok, Facebook, Threads & Pinterest — one image per slide."
                    recommended={platformInfo.exportKind === "png"}
                    onClick={() => runExport("png")}
                  />
                  <ExportOption
                    icon={<FileText size={17} />}
                    title="Download PDF document"
                    sub="Best for LinkedIn — upload as a document post."
                    recommended={platformInfo.exportKind === "pdf"}
                    onClick={() => runExport("pdf")}
                  />
                  <p className="px-3 pb-2 pt-1.5 text-[11px] leading-snug text-app-faint">
                    {planStatus?.subscriptionActive
                      ? "Watermark-free export on your paid plan."
                      : "Free plan exports include a Carouzo watermark."}{" "}
                    {platformInfo.hint} Everything is rendered in your browser at
                    full resolution.
                  </p>
                </div>
              </>
            )}
          </div>

          <Link
            href="/editor"
            className="ml-0.5 flex items-center gap-1 rounded-lg border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover"
          >
            <Plus size={14} />
            New
          </Link>
        </div>
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[212px] shrink-0 flex-col border-r border-app-border bg-app-panel md:flex">
          <SlideList
            deck={deck}
            selectedId={slide.id}
            onSelect={setSelectedId}
            onAdd={handleAdd}
            onDuplicate={handleDuplicate}
            onRemove={handleRemove}
            onMove={handleMove}
          />
        </aside>

        <main className="relative min-w-0 flex-1">
          <CanvasStage
            deck={deck}
            slide={slide}
            index={selectedIndex}
            onCommit={commitField}
            onPrev={() => setSelectedId(deck.slides[selectedIndex - 1]?.id ?? slide.id)}
            onNext={() => setSelectedId(deck.slides[selectedIndex + 1]?.id ?? slide.id)}
          />
        </main>

        <aside className="hidden w-[338px] shrink-0 flex-col border-l border-app-border bg-app-panel lg:flex">
          <Inspector
            deck={deck}
            slide={slide}
            slideIndex={selectedIndex}
            onPatchSlide={patchSelected}
            onDeckPatch={patchDeck}
            onSwitchTemplate={switchTemplate}
            onBrand={setBrand}
            onPatchSlides={(next, title) =>
              mutate(
                deckId,
                (d) => ({ ...d, slides: next, ...(title ? { title } : {}) }),
                "ai-rewrite"
              )
            }
          />
        </aside>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-[min(340px,92vw)] flex-col bg-app-panel shadow-2xl">
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-app-border pl-4 pr-2">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.13em] text-app-muted">
                Edit slide
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close editor panel"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-app-muted transition hover:bg-app-hover hover:text-app-text"
              >
                <X size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Inspector
                deck={deck}
                slide={slide}
                slideIndex={selectedIndex}
                onPatchSlide={patchSelected}
                onDeckPatch={patchDeck}
                onSwitchTemplate={switchTemplate}
                onBrand={setBrand}
                onPatchSlides={(next, title) =>
                  mutate(
                    deckId,
                    (d) => ({ ...d, slides: next, ...(title ? { title } : {}) }),
                    "ai-rewrite"
                  )
                }
              />
            </div>
          </div>
        </div>
      )}

      {preview && (
        <PreviewModal
          deck={deck}
          index={selectedIndex}
          onIndex={(i) => setSelectedId(deck.slides[i]?.id ?? slide.id)}
          onClose={() => setPreview(false)}
        />
      )}

      {exportState && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] w-[min(360px,90vw)] -translate-x-1/2 rounded-2xl border border-app-border bg-app-panel p-4 shadow-2xl">
          <div className="flex items-center gap-2.5 text-[13px] font-semibold text-app-text">
            <Loader2 size={15} className="animate-spin" />
            {exportState.progress.label}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-app-border">
            <div
              className="h-full rounded-full bg-app-ink transition-all"
              style={{
                width: `${Math.round(
                  (exportState.progress.current /
                    Math.max(1, exportState.progress.total)) *
                    100
                )}%`,
              }}
            />
          </div>
          <div className="mt-1.5 text-right text-[11px] font-medium text-app-faint">
            {exportState.progress.current} / {exportState.progress.total}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-app-ink px-4 py-2 text-[12.5px] font-medium text-app-ink-fg shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function Segmented({
  options,
  value,
  onChange,
  title,
}: {
  options: { id: string; label: string; title?: string }[];
  value: string;
  onChange: (id: string) => void;
  title?: string;
}) {
  return (
    <div
      title={title}
      className="flex shrink-0 items-center rounded-lg bg-app-soft p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          title={o.title}
          onClick={() => onChange(o.id)}
          className={`rounded-md px-2.5 py-1.5 text-[12px] font-semibold transition ${
            value === o.id
              ? "bg-app-panel text-app-text shadow-sm"
              : "text-app-muted hover:text-app-text"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ExportOption({
  icon,
  title,
  sub,
  recommended,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  recommended?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-app-hover"
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-app-ink text-app-ink-fg">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[12.5px] font-bold text-app-text">
          {title}
          {recommended && (
            <span className="whitespace-nowrap rounded-full bg-app-accent px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-app-accent-fg">
              Recommended
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[11.5px] leading-snug text-app-muted">
          {sub}
        </span>
      </span>
    </button>
  );
}
