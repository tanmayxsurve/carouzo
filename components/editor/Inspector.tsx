"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import {
  FONT_PAIRS,
  FONT_STACKS,
  LAYOUTS,
  PALETTES,
  PALETTE_KEYS,
  type Brand,
  type Deck,
  type Palette,
  type Slide,
  type SlideLayout,
  type TemplateId,
} from "@/lib/deck";
import { TEMPLATES } from "@/lib/templates";
import { fileToOptimizedDataUrl } from "@/lib/export";
import { ImagePicker } from "./ImagePicker";

const inputCls =
  "w-full rounded-lg border border-[#E4E2DB] bg-white px-3 py-2 text-[13px] text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#0E1014] focus:ring-2 focus:ring-[#0E1014]/10";

const PALETTE_LABELS: Record<keyof Palette, string> = {
  bg: "Background",
  surface: "Surface",
  text: "Text",
  muted: "Muted text",
  accent: "Accent",
  accentText: "Text on accent",
};

type Tab = "slide" | "design" | "brand";

export function Inspector({
  deck,
  slide,
  slideIndex,
  onPatchSlide,
  onDeckPatch,
  onSwitchTemplate,
  onBrand,
}: {
  deck: Deck;
  slide: Slide;
  slideIndex: number;
  onPatchSlide: (patch: Partial<Slide>, historyKey?: string) => void;
  onDeckPatch: (patch: Partial<Deck>, historyKey?: string) => void;
  onSwitchTemplate: (id: TemplateId) => void;
  onBrand: (brand: Brand) => void;
}) {
  const [tab, setTab] = useState<Tab>("slide");
  const logoRef = useRef<HTMLInputElement>(null);

  const usesImage =
    slide.layout === "image" ||
    (slide.layout === "cover" && deck.templateId === "editorial");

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

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-[#E7E5DF] px-3 pt-3">
        {(
          [
            ["slide", "Slide"],
            ["design", "Design"],
            ["brand", "Brand"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`relative px-3 pb-2.5 pt-1 text-[12.5px] font-semibold transition ${
              tab === id
                ? "text-neutral-900"
                : "text-neutral-400 hover:text-neutral-700"
            }`}
          >
            {label}
            {tab === id && (
              <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#0E1014]" />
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
                        ? "bg-[#0E1014] text-[#D7FF3F]"
                        : "border border-[#E4E2DB] bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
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
                      <span className="w-5 shrink-0 text-center text-[11px] font-bold text-neutral-400">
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
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addBullet}
                    disabled={(slide.bullets?.length ?? 0) >= 7}
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#D5D2C9] px-3 py-1.5 text-[12px] font-semibold text-neutral-600 transition hover:border-neutral-400 hover:text-neutral-900 disabled:opacity-40"
                  >
                    <Plus size={13} />
                    Add point
                  </button>
                </div>
              </Field>
            )}

            <div className="rounded-xl bg-[#F4F2EC] px-3 py-2.5 text-[11.5px] leading-relaxed text-neutral-600">
              Tip: wrap words in <code className="rounded bg-white px-1 font-semibold text-neutral-900">*asterisks*</code>{" "}
              to highlight them in the accent colour, e.g.{" "}
              <span className="font-medium text-neutral-800">Publish before you feel *ready*</span>.
            </div>

            {usesImage && (
              <Section title="Image">
                <ImagePicker
                  image={slide.image}
                  onChange={(image) => onPatchSlide({ image })}
                />
              </Section>
            )}
          </div>
        )}

        {tab === "design" && (
          <div className="flex flex-col gap-5">
            <Section title="Template">
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((t) => {
                  const active = deck.templateId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSwitchTemplate(t.id)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        active
                          ? "border-[#0E1014] bg-[#0E1014] text-white shadow-sm"
                          : "border-[#E4E2DB] bg-white hover:border-neutral-400"
                      }`}
                    >
                      <div className="text-[12.5px] font-bold">{t.name}</div>
                      <div
                        className={`mt-0.5 text-[11px] leading-snug ${
                          active ? "text-white/65" : "text-neutral-500"
                        }`}
                      >
                        {t.blurb}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-neutral-400">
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
                          ? "border-[#0E1014] ring-2 ring-[#0E1014]/15"
                          : "border-[#E4E2DB] hover:border-neutral-400"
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
                      <div className="mt-1 px-0.5 text-[11px] font-semibold text-neutral-700">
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
                    <span className="text-[11px] font-medium text-neutral-500">
                      {PALETTE_LABELS[key]}
                    </span>
                    <span className="flex items-center gap-2 rounded-lg border border-[#E4E2DB] bg-white p-1">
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
                      <span className="truncate text-[11px] font-medium uppercase text-neutral-500">
                        {deck.palette[key]}
                      </span>
                    </span>
                  </label>
                ))}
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
                          ? "border-[#0E1014] bg-[#0E1014] text-white"
                          : "border-[#E4E2DB] bg-white hover:border-neutral-400"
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
                          active ? "text-white/55" : "text-neutral-400"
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
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E4E2DB] bg-[#FAF9F6]">
                  {deck.brand.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={deck.brand.logo}
                      alt="Logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-neutral-400">None</span>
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
                      try {
                        const dataUrl = await fileToOptimizedDataUrl(file, 320, {
                          keepPng: true,
                        });
                        onBrand({ ...deck.brand, logo: dataUrl });
                      } catch {
                        /* ignore */
                      }
                      if (logoRef.current) logoRef.current.value = "";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => logoRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DB] bg-white px-3 py-1.5 text-[12px] font-semibold text-neutral-800 transition hover:bg-neutral-50"
                  >
                    <Upload size={13} />
                    Upload logo
                  </button>
                  {deck.brand.logo && (
                    <button
                      type="button"
                      onClick={() => onBrand({ ...deck.brand, logo: undefined })}
                      className="flex items-center gap-1.5 px-1 text-[11.5px] font-medium text-neutral-500 transition hover:text-red-600"
                    >
                      <Trash2 size={12} />
                      Remove logo
                    </button>
                  )}
                </div>
              </div>
            </Section>

            <div className="rounded-xl bg-[#F4F2EC] px-3 py-2.5 text-[11.5px] leading-relaxed text-neutral-600">
              Your brand is applied to every slide and remembered as the
              default for new carousels.
            </div>
          </div>
        )}
      </div>
    </div>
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
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-neutral-500">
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
      <div className="mb-1.5 text-[12px] font-semibold text-neutral-700">
        {label}
      </div>
      {children}
    </div>
  );
}
