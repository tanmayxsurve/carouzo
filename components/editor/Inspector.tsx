"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import {
  FONT_PAIRS,
  FONT_STACKS,
  LAYOUTS,
  PALETTES,
  PALETTE_KEYS,
  PLATFORMS,
  TEXT_SIZES,
  getDefaultAspect,
  getDimensions,
  getFormatLabel,
  getPlatformFormats,
  isAspectSupported,
  type Brand,
  type Deck,
  type Palette,
  type Platform,
  type Slide,
  type SlideLayout,
  type SlideStat,
  type TemplateId,
  type TextAlign,
} from "@/lib/deck";
import {
  TEMPLATE_CATEGORIES,
  getTemplate,
  getTemplatesByCategory,
  type TemplateCategoryId,
} from "@/lib/templates";
import { useAppConfig } from "@/components/AppConfig";
import { fileToOptimizedDataUrl } from "@/lib/export";
import { storeImageDataUrl } from "@/lib/upload";
import { ImagePicker } from "./ImagePicker";
import { AiPanel } from "./AiPanel";

const inputCls =
  "w-full rounded-lg border border-app-border bg-app-input px-3 py-2 text-[13px] text-app-text outline-none transition placeholder:text-app-faint focus:border-app-ink focus:ring-2 focus:ring-app-ring";

const PALETTE_LABELS: Record<keyof Palette, string> = {
  bg: "Background",
  surface: "Surface",
  text: "Text",
  muted: "Muted text",
  accent: "Accent",
  accentText: "Text on accent",
};

type Tab = "slide" | "design" | "brand" | "ai";

export function Inspector({
  deck,
  slide,
  slideIndex,
  onPatchSlide,
  onDeckPatch,
  onSwitchTemplate,
  onBrand,
  onPatchSlides,
}: {
  deck: Deck;
  slide: Slide;
  slideIndex: number;
  onPatchSlide: (patch: Partial<Slide>, historyKey?: string) => void;
  onDeckPatch: (patch: Partial<Deck>, historyKey?: string) => void;
  onSwitchTemplate: (id: TemplateId) => void;
  onBrand: (brand: Brand) => void;
  onPatchSlides: (slides: Slide[], title?: string) => void;
}) {
  const { authEnabled } = useAppConfig();
  const [tab, setTab] = useState<Tab>("slide");
  const [logoUploading, setLogoUploading] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<TemplateCategoryId>(
    () => getTemplate(deck.templateId).category
  );
  const logoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTemplateCategory(getTemplate(deck.templateId).category);
  }, [deck.templateId]);

  const usesImage =
    slide.layout === "image" ||
    (slide.layout === "cover" && getTemplate(deck.templateId).coverHasImage);
  const usesStats = Boolean(getTemplate(deck.templateId).usesStats);

  function setLayout(layout: SlideLayout) {
    if (layout === slide.layout) return;
    const patch: Partial<Slide> = { layout };
    if (layout === "list" && (!slide.bullets || slide.bullets.length < 2)) {
      patch.bullets = ["First point", "Second point", "Third point"];
    }
    if (layout === "quote" && !slide.quoteAuthor) {
      patch.quoteAuthor = deck.brand.name || "Your Name";
    }
    if (layout === "image" && slide.image === undefined) {
      patch.image = null;
    }
    onPatchSlide(patch);
  }

  function updateBullet(i: number, value: string) {
    const bullets = [...(slide.bullets ?? [])];
    bullets[i] = value;
    onPatchSlide({ bullets }, `bullet:${slide.id}:${i}`);
  }

  function addBullet() {
    const bullets = [...(slide.bullets ?? [])];
    if (bullets.length >= 7) return;
    bullets.push("New point");
    onPatchSlide({ bullets });
  }

  function removeBullet(i: number) {
    const bullets = (slide.bullets ?? []).filter((_, idx) => idx !== i);
    onPatchSlide({ bullets });
  }

  function patchStat(
    stats: SlideStat[] | null | undefined,
    i: number,
    key: "label" | "value",
    value: string
  ): SlideStat[] {
    const list = stats?.length
      ? stats.map((s) => ({ ...s }))
      : [{ label: "", value: "" }];
    while (list.length <= i) list.push({ label: "", value: "" });
    list[i] = { ...list[i], [key]: value };
    return list;
  }

  function addStat(
    stats: SlideStat[] | null | undefined,
    label: string,
    value: string
  ): SlideStat[] {
    const list = stats?.length ? stats.map((s) => ({ ...s })) : [];
    if (list.length >= 12) return list;
    list.push({ label, value });
    return list;
  }

  function removeStat(
    stats: SlideStat[] | null | undefined,
    i: number
  ): SlideStat[] {
    const list = stats?.length
      ? stats.filter((_, idx) => idx !== i).map((s) => ({ ...s }))
      : [];
    return list.length ? list : [];
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-app-border px-3 pt-3">
        {(
          [
            ["slide", "Slide"],
            ["design", "Design"],
            ["brand", "Brand"],
            ["ai", "AI"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`relative px-3 pb-2.5 pt-1 text-[12.5px] font-semibold transition ${
              tab === id
                ? "text-app-text"
                : "text-app-faint hover:text-app-text"
            }`}
          >
            {label}
            {tab === id && (
              <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-app-ink" />
            )}
          </button>
        ))}
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto p-4">
        {tab === "slide" && (
          <div className="flex flex-col gap-4">
            <Section title={`Slide ${slideIndex + 1} layout`}>
              <div className="grid grid-cols-3 gap-1.5">
                {LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    title={l.hint}
                    onClick={() => setLayout(l.id)}
                    className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition ${
                      slide.layout === l.id
                        ? "bg-app-ink text-app-ink-fg"
                        : "border border-app-border bg-app-panel text-app-muted hover:bg-app-hover hover:text-app-text"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </Section>

            <Field label="Kicker">
              <input
                className={inputCls}
                value={slide.kicker ?? ""}
                placeholder="Small label above the headline"
                onChange={(e) =>
                  onPatchSlide(
                    { kicker: e.target.value },
                    `text:${slide.id}:kicker`
                  )
                }
              />
            </Field>

            <Field label={slide.layout === "quote" ? "Quote" : "Headline"}>
              <textarea
                className={`${inputCls} resize-none leading-snug`}
                rows={2}
                value={slide.headline}
                placeholder="Headline"
                onChange={(e) =>
                  onPatchSlide(
                    { headline: e.target.value },
                    `text:${slide.id}:headline`
                  )
                }
              />
            </Field>

            {slide.layout !== "list" && (
              <Field
                label={slide.layout === "quote" ? "Extra context (optional)" : "Body"}
              >
                <textarea
                  className={`${inputCls} resize-none leading-snug`}
                  rows={slide.layout === "cover" || slide.layout === "cta" ? 3 : 4}
                  value={slide.body ?? ""}
                  placeholder="Short supporting copy"
                  onChange={(e) =>
                    onPatchSlide(
                      { body: e.target.value },
                      `text:${slide.id}:body`
                    )
                  }
                />
              </Field>
            )}

            {slide.layout === "quote" && (
              <Field label="Author">
                <input
                  className={inputCls}
                  value={slide.quoteAuthor ?? ""}
                  placeholder="Who said it"
                  onChange={(e) =>
                    onPatchSlide(
                      { quoteAuthor: e.target.value },
                      `text:${slide.id}:author`
                    )
                  }
                />
              </Field>
            )}

            {slide.layout === "list" && (
              <Field label={`Bullets (${slide.bullets?.length ?? 0})`}>
                <div className="flex flex-col gap-1.5">
                  {(slide.bullets ?? []).map((b, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="w-5 shrink-0 text-center text-[11px] font-bold text-app-faint">
                        {i + 1}
                      </span>
                      <input
                        className={inputCls}
                        value={b}
                        onChange={(e) => updateBullet(i, e.target.value)}
                      />
                      <button
                        type="button"
                        title="Remove point"
                        onClick={() => removeBullet(i)}
                        disabled={(slide.bullets?.length ?? 0) <= 2}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-faint transition hover:bg-red-500/10 hover:text-red-500 disabled:opacity-30"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addBullet}
                    disabled={(slide.bullets?.length ?? 0) >= 7}
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-app-border-strong px-3 py-1.5 text-[12px] font-semibold text-app-muted transition hover:border-app-faint hover:text-app-text disabled:opacity-40"
                  >
                    <Plus size={13} />
                    Add point
                  </button>
                </div>
              </Field>
            )}

            <div className="rounded-xl bg-app-soft px-3 py-2.5 text-[11.5px] leading-relaxed text-app-muted">
              Tip: wrap words in <code className="rounded bg-app-panel px-1 font-semibold text-app-text">*asterisks*</code>{" "}
              to highlight them in the accent colour, e.g.{" "}
              <span className="font-medium text-app-text">Publish before you feel *ready*</span>.
            </div>

            {usesImage && (
              <Section title="Image">
                <ImagePicker
                  image={slide.image}
                  onChange={(image) => onPatchSlide({ image })}
                />
              </Section>
            )}

            {usesStats && (
              <Section title="Stats / data">
                <p className="mb-2 text-[11px] leading-snug text-app-faint">
                  Set the numbers and labels the template shows. Leave a row empty to use its default.
                </p>
                <div className="flex flex-col gap-1.5">
                  {(slide.stats && slide.stats.length ? slide.stats : [""]).map((_, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <input
                        className={inputCls}
                        value={slide.stats?.[i]?.label ?? ""}
                        placeholder={`Label ${i + 1}`}
                        onChange={(e) =>
                          onPatchSlide(
                            { stats: patchStat(slide.stats, i, "label", e.target.value) },
                            `stats:${slide.id}:${i}:label`
                          )
                        }
                      />
                      <input
                        className={`${inputCls} w-24 shrink-0`}
                        value={slide.stats?.[i]?.value ?? ""}
                        placeholder="Value"
                        onChange={(e) =>
                          onPatchSlide(
                            { stats: patchStat(slide.stats, i, "value", e.target.value) },
                            `stats:${slide.id}:${i}:value`
                          )
                        }
                      />
                      {i > 0 && (
                        <button
                          type="button"
                          title="Remove this stat"
                          onClick={() =>
                            onPatchSlide(
                              { stats: removeStat(slide.stats, i) },
                              `stats:${slide.id}:remove:${i}`
                            )
                          }
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-app-faint transition hover:bg-red-500/10 hover:text-red-500"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      onPatchSlide({ stats: addStat(slide.stats, "Metric", "") })
                    }
                    disabled={(slide.stats?.length ?? 0) >= 12}
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-app-border-strong px-3 py-1.5 text-[12px] font-semibold text-app-muted transition hover:border-app-faint hover:text-app-text disabled:opacity-40"
                  >
                    <Plus size={13} />
                    Add stat
                  </button>
                </div>
              </Section>
            )}
          </div>
        )}

        {tab === "design" && (
          <div className="flex flex-col gap-5">
            <Section title="Platform & format">
              <div className="flex flex-col gap-2.5">
                <select
                  aria-label="Platform"
                  value={deck.platform}
                  onChange={(e) => {
                    const platform = e.target.value as Platform;
                    const aspect = isAspectSupported(platform, deck.aspect)
                      ? deck.aspect
                      : getDefaultAspect(platform);
                    onDeckPatch({ platform, aspect });
                  }}
                  className={inputCls}
                >
                  {PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1.5">
                  {getPlatformFormats(deck.platform).map((f) => {
                    const active = deck.aspect === f.aspect;
                    return (
                      <button
                        key={f.aspect}
                        type="button"
                        onClick={() => onDeckPatch({ aspect: f.aspect })}
                        className={`rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition ${
                          active
                            ? "bg-app-ink text-app-ink-fg"
                            : "border border-app-border bg-app-panel text-app-muted hover:bg-app-hover hover:text-app-text"
                        }`}
                      >
                        {f.format === "Feed" ? f.aspect : `${f.format} ${f.aspect}`}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] leading-snug text-app-faint">
                  {getFormatLabel(deck.platform, deck.aspect)} ·{" "}
                  {getDimensions(deck.aspect).w} × {getDimensions(deck.aspect).h} px
                </p>
              </div>
            </Section>

            <Section title="Template">
              <select
                aria-label="Template category"
                value={templateCategory}
                onChange={(e) =>
                  setTemplateCategory(e.target.value as TemplateCategoryId)
                }
                className={inputCls}
              >
                {TEMPLATE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({getTemplatesByCategory(c.id).length})
                  </option>
                ))}
              </select>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {getTemplatesByCategory(templateCategory).map((t) => {
                  const active = deck.templateId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSwitchTemplate(t.id)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        active
                          ? "border-app-ink bg-app-ink text-app-ink-fg shadow-sm"
                          : "border-app-border bg-app-panel hover:border-app-faint"
                      }`}
                    >
                      <div className="text-[12.5px] font-bold">{t.name}</div>
                      <div
                        className={`mt-0.5 text-[11px] leading-snug ${
                          active ? "text-app-ink-fg/70" : "text-app-muted"
                        }`}
                      >
                        {t.blurb}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-app-faint">
                Switching template applies its default palette and fonts.
              </p>
            </Section>

            <Section title="Palette">
              <div className="grid grid-cols-3 gap-2">
                {PALETTES.map((preset) => {
                  const active = deck.paletteId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onDeckPatch({
                          palette: { ...preset.palette },
                          paletteId: preset.id,
                        })
                      }
                      className={`rounded-xl border p-1.5 text-left transition ${
                        active
                          ? "border-app-ink ring-2 ring-app-ring"
                          : "border-app-border bg-app-panel hover:border-app-faint"
                      }`}
                    >
                      <div
                        className="relative h-10 overflow-hidden rounded-lg"
                        style={{ background: preset.palette.bg }}
                      >
                        <span
                          className="absolute left-2 top-2 h-2 w-8 rounded-full"
                          style={{ background: preset.palette.text }}
                        />
                        <span
                          className="absolute bottom-2 left-2 h-2 w-5 rounded-full"
                          style={{ background: preset.palette.muted }}
                        />
                        <span
                          className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full"
                          style={{ background: preset.palette.accent }}
                        />
                      </div>
                      <div className="mt-1 px-0.5 text-[11px] font-semibold text-app-text">
                        {preset.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section title="Custom colours">
              <div className="grid grid-cols-2 gap-2.5">
                {PALETTE_KEYS.map((key) => (
                  <label key={key} className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-app-muted">
                      {PALETTE_LABELS[key]}
                    </span>
                    <span className="flex items-center gap-2 rounded-lg border border-app-border bg-app-input p-1">
                      <input
                        type="color"
                        value={deck.palette[key]}
                        onChange={(e) =>
                          onDeckPatch(
                            {
                              palette: {
                                ...deck.palette,
                                [key]: e.target.value,
                              },
                              paletteId: "custom",
                            },
                            `palette:${key}`
                          )
                        }
                        className="h-7 w-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <span className="truncate text-[11px] font-medium uppercase text-app-muted">
                        {deck.palette[key]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </Section>

            <Section title="Typography">
              <div className="flex flex-col gap-3">
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-app-muted">Text size</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TEXT_SIZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onDeckPatch({ textSize: s.id })}
                        className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition ${
                          (deck.textSize ?? "md") === s.id
                            ? "bg-app-ink text-app-ink-fg"
                            : "border border-app-border bg-app-panel text-app-muted hover:bg-app-hover hover:text-app-text"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-app-muted">Text alignment</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["left", "center", "right"] as TextAlign[]).map((a) => {
                      const active = (deck.textAlign ?? "left") === a;
                      return (
                        <button
                          key={a}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onDeckPatch({ textAlign: a })}
                          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[12px] capitalize transition ${
                            active
                              ? "bg-app-ink text-app-ink-fg"
                              : "border border-app-border bg-app-panel text-app-muted hover:bg-app-hover hover:text-app-text"
                          }`}
                        >
                          <AlignIcon align={a} />
                          {a}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="text-[11px] leading-snug text-app-faint">
                  These apply to the whole carousel and scale the text (not the
                  layout) for the slide you export.
                </p>
              </div>
            </Section>

            <Section title="Fonts">
              <div className="flex flex-col gap-1.5">
                {FONT_PAIRS.map((pair) => {
                  const active = deck.fontPairId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => onDeckPatch({ fontPairId: pair.id })}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-app-ink bg-app-ink text-app-ink-fg"
                          : "border-app-border bg-app-panel hover:border-app-faint"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="text-[22px] leading-none"
                          style={{ fontFamily: FONT_STACKS[pair.heading] }}
                        >
                          Aa
                        </span>
                        <span className="text-[12.5px] font-semibold">
                          {pair.name}
                        </span>
                      </span>
                      <span
                        className={`text-[10.5px] capitalize ${
                          active ? "text-app-ink-fg/60" : "text-app-faint"
                        }`}
                      >
                        {pair.heading} · {pair.body}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>
          </div>
        )}

        {tab === "brand" && (
          <div className="flex flex-col gap-4">
            <Field label="Brand or creator name">
              <input
                className={inputCls}
                value={deck.brand.name}
                placeholder="Your Name"
                onChange={(e) =>
                  onBrand({ ...deck.brand, name: e.target.value })
                }
              />
            </Field>
            <Field label="Handle">
              <input
                className={inputCls}
                value={deck.brand.handle}
                placeholder="@yourhandle"
                onChange={(e) =>
                  onBrand({ ...deck.brand, handle: e.target.value })
                }
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v && !v.startsWith("@")) {
                    onBrand({ ...deck.brand, handle: `@${v}` });
                  }
                }}
              />
            </Field>

            <Section title="Logo">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-app-border bg-app-input">
                  {deck.brand.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={deck.brand.logo}
                      alt="Logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-app-faint">None</span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setLogoUploading(true);
                      try {
                        const dataUrl = await fileToOptimizedDataUrl(file, 320, {
                          keepPng: true,
                        });
                        const logo = authEnabled
                          ? await storeImageDataUrl(dataUrl)
                          : dataUrl;
                        onBrand({ ...deck.brand, logo });
                      } catch (err) {
                        console.error("Logo upload failed:", err);
                      } finally {
                        setLogoUploading(false);
                        if (logoRef.current) logoRef.current.value = "";
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={logoUploading}
                    onClick={() => logoRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg border border-app-border bg-app-panel px-3 py-1.5 text-[12px] font-semibold text-app-text transition hover:bg-app-hover disabled:opacity-50"
                  >
                    {logoUploading ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Upload size={13} />
                    )}
                    {logoUploading ? "Uploading…" : "Upload logo"}
                  </button>
                  {deck.brand.logo && (
                    <button
                      type="button"
                      onClick={() => onBrand({ ...deck.brand, logo: undefined })}
                      className="flex items-center gap-1.5 px-1 text-[11.5px] font-medium text-app-muted transition hover:text-red-500"
                    >
                      <Trash2 size={12} />
                      Remove logo
                    </button>
                  )}
                </div>
              </div>
            </Section>

            <div className="rounded-xl bg-app-soft px-3 py-2.5 text-[11.5px] leading-relaxed text-app-muted">
              Your brand is applied to every slide and remembered as the
              default for new carousels.
            </div>
          </div>
        )}
        {tab === "ai" && (
          <AiPanel
            deck={deck}
            slide={slide}
            onPatchSlides={onPatchSlides}
          />
        )}
      </div>
    </div>
  );
}

function AlignIcon({ align }: { align: TextAlign }) {
  const x = { left: 2, center: 6, right: 14 }[align];
  const w = { left: 20, center: 12, right: 8 }[align];
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x={x} y="4" width={18} height="2.6" rx="1.3" transform={`translate(${4 - x} 0)`} opacity="0" />
      <rect x={x} y="4" width={18} height="2.6" rx="1.3" />
      <rect x={x} y="10" width={w + 4} height="2.6" rx="1.3" />
      <rect x={x} y="16" width={w} height="2.6" rx="1.3" />
    </svg>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-app-muted">
        {title}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 text-[12px] font-semibold text-app-text">
        {label}
      </div>
      {children}
    </div>
  );
}
