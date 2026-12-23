"use client";

import {
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
} from "../../shared";
import { getDimensions, stripMarkers, type SlideStat } from "@/lib/deck";
import {
  ArrowIcon,
  BarIcon,
  Brand,
  BrandRow,
  CheckIcon,
  Kicker,
  LineGrid,
  Stage,
  Swipe,
  displayHandle,
  imgHeight,
  pageLabel,
  show,
  type DesignProps,
} from "../designKit";

function listSizes(square: boolean, n: number) {
  return square
    ? n <= 3 ? 27 : n === 4 ? 24 : n === 5 ? 21 : 18
    : n <= 3 ? 32 : n === 4 ? 28 : n === 5 ? 24 : n === 6 ? 21 : 19;
}

function firstNumber(text?: string): string {
  const m = (text ?? "").match(/(\d+(?:[.,]\d+)?\s*[%×x+]?)/);
  return m ? m[1].replace(/\s+/g, "") : "";
}

/** Prefer a user-supplied stat value, else a fallback. */
function statVal(stats: SlideStat[] | null | undefined, i: number, fb: string): string {
  return stats?.[i]?.value?.trim() || fb;
}
function statLabel(stats: SlideStat[] | null | undefined, i: number, fb: string): string {
  return stats?.[i]?.label?.trim() || fb;
}
function statNum(stats: SlideStat[] | null | undefined, i: number, fb: number): number {
  const v = stats?.[i]?.value;
  const n = v ? parseFloat(v.replace(/[,%×x+]/g, "")) : NaN;
  return Number.isFinite(n) ? Math.round(n) : fb;
}

/* -------------------------------------------------------------------------- */
/* 1. Big Numbers                                                             */
/* -------------------------------------------------------------------------- */

export function BigNumbers({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const stats = slide.stats ?? [];
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const heroNum = statVal(stats, 0, firstNumber(slide.headline) || firstNumber(slide.body) || String(ctx.index + 1));
  const heroLabel = statLabel(stats, 1, "Data report");
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.09)} 1.5px, transparent 1.5px)`, backgroundSize: "34px 34px" }} />
      <div style={{ position: "absolute", right: -80, top: 90, width: 420, height: 16, background: hexA(p.accent, 0.28), transform: "rotate(-34deg)" }} />
      <div style={{ position: "absolute", right: 40, top: 190, width: 320, height: 8, background: hexA(p.text, 0.14), transform: "rotate(-34deg)" }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.surface, 0.8)} pillBorder={hexA(p.text, 0.12)} />;
  const label = (text: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9, background: hexA(p.accent, 0.16), border: `2px solid ${hexA(p.accent, 0.42)}`, color: p.accent, padding: "8px 16px", borderRadius: 8, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase" }}>{text}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
          <div style={{ position: "absolute", right: -10, top: "50%", transform: "translateY(-50%)", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${square ? 420 : 500} * 1px * var(--slide-fs, 1))`, lineHeight: 0.8, color: hexA(p.accent, 0.14), letterSpacing: "-0.06em", pointerEvents: "none" }}>{heroNum}</div>
          <div style={{ position: "relative" }}>
            <div style={{ marginBottom: 24 }}>{label(heroLabel)}</div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 108, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.04em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 760 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 38 }}>
              {handle && <span style={{ background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 8, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
              <Swipe ctx={ctx} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const body = listSizes(square, n);
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 12 }}>
            {bullets.map((b, i) => {
              const num = firstNumber(b) || String(i + 1).padStart(2, "0");
              const rest = firstNumber(b) ? b.replace(num, "").replace(/^[\s—–:-]+/, "").trim() : b;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, background: hexA(p.surface, 0.76), borderRadius: 16, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
                  <span style={{ minWidth: n > 4 ? 88 : 108, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 30 : 36} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1, letterSpacing: "-0.04em", flexShrink: 0 }}>{num}</span>
                  <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={rest || b} hl={p.accent} /></span>
                </div>
              );
            })}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 10 }}>
            <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${square ? 180 : 220} * 1px * var(--slide-fs, 1))`, lineHeight: 0.85, color: p.accent, letterSpacing: "-0.06em" }}>{heroNum}</span>
            <span style={{ width: 70, height: 5, background: p.accent, marginBottom: 26 }} />
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 70 : 84, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted, maxWidth: 840 }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 490), borderRadius: 22 }} />
            <div style={{ position: "absolute", left: 24, bottom: 24, background: p.bg, borderRadius: 16, padding: "16px 22px", border: `2px solid ${hexA(p.accent, 0.45)}`, boxShadow: "0 18px 40px -24px rgba(0,0,0,0.6)" }}>
              <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${46} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: p.accent }}>{statVal(stats, 0, firstNumber(slide.headline) || "2×")}</div>
              <div style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.muted, marginTop: 2 }}>{statLabel(stats, 1, "more replies")}</div>
            </div>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginTop: 28, marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: hexA(p.surface, 0.8), borderRadius: 28, padding: square ? "42px 40px" : "54px 48px", border: `2px solid ${hexA(p.accent, 0.4)}`, overflow: "hidden" }}>
            <span style={{ position: "absolute", right: -12, bottom: -70, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${300} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.14) }}>{heroNum}</span>
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${118} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 68 }}>&ldquo;</span>{label("Key insight")}</div>
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.025em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.accent, color: p.accentText, borderRadius: 28, padding: square ? "44px 40px" : "58px 50px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}><BarIcon size={26} color={p.accentText} /><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase" }}>Save the report</span></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accentText, opacity: 0.85, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accentText} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.accentText }} />
          <T ctx={ctx} field="body" hl={p.accentText} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: hexA(p.accentText, 0.88) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Stat Cards                                                              */
/* -------------------------------------------------------------------------- */

export function StatCards({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const stats = slide.stats ?? [];
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.05)} size={68} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: p.accent }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.1)} />;
  const bars = [42, 68, 54, 88, 74, 96, 62];
  const tile = (label: string, value: string, accent = false) => (
    <div style={{ background: accent ? p.accent : p.surface, color: accent ? p.accentText : p.text, borderRadius: 18, padding: "16px 18px", border: `2px solid ${accent ? p.accent : hexA(p.text, 0.08)}` }}>
      <div style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 700, opacity: accent ? 0.85 : 0.62, marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${38} * 1px * var(--slide-fs, 1))`, lineHeight: 1 }}>{value}</div>
    </div>
  );
  const chart = (height = 100) => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height }}>
      {bars.map((h, i) => <span key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 6, background: i === 5 ? p.accent : hexA(p.accent, 0.26) }} />)}
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 30 }}>
            {tile(statLabel(stats, 0, "Templates"), statVal(stats, 0, "30"), true)}{tile(statLabel(stats, 1, "Categories"), statVal(stats, 1, "10"))}{tile(statLabel(stats, 2, "Formats"), statVal(stats, 2, "04"))}
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 86 : 100, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 36 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "12px 24px", borderRadius: 12, fontWeight: 800, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <Swipe ctx={ctx} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const body = listSizes(square, n);
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 24 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => {
              const num = firstNumber(b);
              const full = i === 0 || (i === n - 1 && n % 2 === 0 && n > 2);
              return (
                <div key={i} style={{ gridColumn: full ? "1 / -1" : undefined, background: i === 0 ? p.accent : p.surface, color: i === 0 ? p.accentText : p.text, borderRadius: 20, padding: n > 4 ? "14px 18px" : "18px 20px", border: `2px solid ${i === 0 ? p.accent : hexA(p.text, 0.08)}`, display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${num ? (n > 4 ? 28 : 34) : 24} * 1px * var(--slide-fs, 1))`, color: i === 0 ? p.accentText : p.accent, flexShrink: 0, lineHeight: 1 }}>{num || String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500 }}><Highlighted text={b} hl={i === 0 ? p.accentText : p.accent} /></span>
                </div>
              );
            })}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
            <div style={{ background: p.surface, borderRadius: 20, padding: "18px 20px", border: `2px solid ${hexA(p.text, 0.08)}` }}><div style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted, marginBottom: 10 }}>Weekly trend</div>{chart(92)}</div>
            <div style={{ background: p.accent, color: p.accentText, borderRadius: 20, padding: "18px 20px" }}><div style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, opacity: 0.85, marginBottom: 8 }}>{statLabel(stats, 0, stripMarkers(slide.kicker ?? "") || "Metric")}</div><div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${62} * 1px * var(--slide-fs, 1))`, lineHeight: 1 }}>{statVal(stats, 0, firstNumber(slide.headline) || "05")}</div><div style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 600, opacity: 0.82, marginTop: 4 }}>in focus</div></div>
          </div>
          <div style={{ background: p.bg, borderRadius: 24, padding: square ? "32px 32px" : "40px 38px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 46, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 18, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.surface, borderRadius: 26, padding: 14, border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 360, 460), borderRadius: 18 }} />
            <div style={{ position: "absolute", right: 28, bottom: 28, background: p.accent, color: p.accentText, borderRadius: 16, padding: "14px 18px" }}><div style={{ fontSize: `calc(${17} * 1px * var(--slide-fs, 1))`, fontWeight: 700, opacity: 0.85 }}>Saves</div><div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${38} * 1px * var(--slide-fs, 1))`, lineHeight: 1 }}>{statVal(stats, 0, firstNumber(slide.headline) || "+84%")}</div></div>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginTop: 26, marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.surface, borderRadius: 26, padding: square ? "40px 38px" : "52px 46px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span><span style={{ width: 86 }}>{chart(50)}</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
          <div style={{ background: p.surface, borderRadius: 20, padding: "18px 20px", border: `2px solid ${hexA(p.text, 0.08)}` }}>{chart(86)}</div>
          <div style={{ background: p.accent, color: p.accentText, borderRadius: 20, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, opacity: 0.85 }}>Next step</div><div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${48} * 1px * var(--slide-fs, 1))`, lineHeight: 1, marginTop: 4 }}>→</div></div>
        </div>
        <div style={{ background: p.bg, borderRadius: 26, padding: square ? "38px 36px" : "48px 44px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 20, fontSize: `calc(${square ? 27 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 28, background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 14, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Survey Report                                                           */
/* -------------------------------------------------------------------------- */

export function SurveyReport({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const stats = slide.stats ?? [];
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const heroNum = statVal(stats, 0, firstNumber(slide.headline) || firstNumber(slide.body) || "84%");
  const heroCaption = statLabel(stats, 0, "of creators agree");
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.04)} size={84} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 18, background: `repeating-linear-gradient(90deg, ${p.accent} 0px, ${p.accent} 18px, transparent 18px, transparent 32px)` }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, borderBottom: `2px solid ${p.text}`, paddingBottom: 14 }}>
      <Brand ctx={ctx} />
      <span style={{ fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.muted }}>Survey report · {pageLabel(ctx)}</span>
    </div>
  );
  const barRow = (label: string, pct: number, color = p.accent) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.text }}>{label}</span><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))`, color }}>{pct}%</span></div>
      <div style={{ height: 14, borderRadius: 99, background: hexA(p.text, 0.1), overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: color }} /></div>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
            <span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.18em", textTransform: "uppercase", color: p.accent }}>Research brief</span>
            <span style={{ flex: 1, height: 2, background: hexA(p.text, 0.2) }} />
            <span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, color: p.muted, fontWeight: 600 }}>5 slides</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.025em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 36 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "12px 24px", borderRadius: 6, fontWeight: 700, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <Swipe ctx={ctx} />
          </div>
          <div style={{ marginTop: 32 }}>{barRow(statLabel(stats, 1, "Saves on slides 2–4"), statNum(stats, 1, 84))}</div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const body = listSizes(square, n);
    const pcts = [84, 72, 64, 56, 48, 40];
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 24 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {bullets.map((b, i) => {
              const pct = firstNumber(b) ? parseInt(firstNumber(b), 10) || pcts[i % pcts.length] : pcts[i % pcts.length];
              return (
                <div key={i} style={{ padding: n > 4 ? "9px 0" : "12px 0", borderBottom: `1px solid ${hexA(p.text, 0.14)}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 7 }}>
                    <span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${body + 8} * 1px * var(--slide-fs, 1))`, color: p.accent, width: 86, flexShrink: 0 }}>{pct}%</span>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                  </div>
                  <div style={{ height: n > 4 ? 10 : 13, borderRadius: 99, background: hexA(p.text, 0.1), overflow: "hidden", marginLeft: 102 }}><div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: i === 0 ? p.accent : hexA(p.accent, 0.55 - i * 0.06) }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 20, marginBottom: 18 }}>
            <span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${square ? 170 : 210} * 1px * var(--slide-fs, 1))`, lineHeight: 0.82, color: p.accent, letterSpacing: "-0.04em" }}>{heroNum}</span>
            <div style={{ paddingBottom: 18 }}>
              <div style={{ width: 70, height: 4, background: p.text, marginBottom: 10 }} />
              <div style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.muted }}>{heroCaption}</div>
            </div>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 70 : 84, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.025em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
          <div style={{ display: "flex", gap: 8, marginTop: 28 }}>{[38, 54, 68, 84, 92].map((h, i) => <span key={i} style={{ flex: 1, height: h, borderRadius: 8, background: i === 3 ? p.accent : hexA(p.accent, 0.25) }} />)}</div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 18, alignItems: "stretch" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 480), borderRadius: 10 }} />
            <div style={{ background: p.surface, borderRadius: 10, padding: "20px 18px", border: `2px solid ${hexA(p.text, 0.1)}`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: p.accent, marginBottom: 14 }}>Snapshot</div>
              {barRow(statLabel(stats, 1, "Visual slides"), statNum(stats, 1, 78), p.accent)}{barRow(statLabel(stats, 2, "Text only"), statNum(stats, 2, 46), hexA(p.text, 0.4))}
            </div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 26, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 56 : 66, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 10, fontSize: `calc(${square ? 26 : 29} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.surface, borderRadius: 10, padding: square ? "40px 38px" : "52px 46px", borderLeft: `10px solid ${p.accent}` }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</div>
            <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.18, letterSpacing: "-0.015em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: p.muted }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.text, color: p.bg, borderRadius: 10, padding: square ? "42px 38px" : "54px 46px" }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.accent} style={{ color: p.accent, marginBottom: 14, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.bg }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: hexA(p.bg, 0.76) }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 30 }}>
            {handle && <span style={{ background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 6, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10, color: p.accent, fontWeight: 700, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }}>Save the report <ArrowIcon size={24} color={p.accent} /></span>
          </div>
        </div>
      </div>
    </Stage>
  );
}
