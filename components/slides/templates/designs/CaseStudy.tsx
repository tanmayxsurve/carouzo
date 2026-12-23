"use client";

import {
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
} from "../../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";
import {
  ArrowIcon,
  Brand,
  BrandRow,
  CheckIcon,
  ClockIcon,
  Kicker,
  LineGrid,
  Page,
  SparkIcon,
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
    ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
    : n <= 3 ? 34 : n === 4 ? 30 : n === 5 ? 26 : n === 6 ? 23 : 21;
}

/* -------------------------------------------------------------------------- */
/* 1. Case Study                                                              */
/* -------------------------------------------------------------------------- */

export function CaseStudyReport({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const coverDecor = (
    <>
      <ImageSlot ctx={ctx} style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,8,8,0.25) 0%, rgba(8,8,8,0.15) 35%, rgba(8,8,8,0.72) 100%)" }} />
    </>
  );
  const paperDecor = (
    <>
      <LineGrid color={hexA(p.text, 0.045)} size={72} />
      <div style={{ position: "absolute", left: 54, top: 0, bottom: 0, width: 2, background: hexA(p.text, 0.1) }} />
      <div style={{ position: "absolute", right: 54, top: 0, bottom: 0, width: 2, background: hexA(p.text, 0.1) }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.1)} />;
  const darkHeader = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} color="#fff" />
      <Page ctx={ctx} color="rgba(255,255,255,0.8)" />
    </div>
  );
  const sectionLabel = (label: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
      <span style={{ width: 34, height: 2, background: p.accent }} />
      <span style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.16em", textTransform: "uppercase", color: p.accent }}>{label}</span>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={coverDecor} pad={64}>
        {darkHeader}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div style={{ background: p.bg, borderRadius: 6, padding: square ? "32px 32px" : "40px 40px", boxShadow: `0 26px 60px -30px rgba(0,0,0,0.6)`, borderTop: `8px solid ${p.accent}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 0, letterSpacing: "0.16em" }} />}
              <span style={{ fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: p.muted }}>Report · {pageLabel(ctx)}</span>
            </div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 90, 50, 26, 1.32)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 20, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28 }}>
              {handle && <span style={{ background: p.text, color: p.bg, padding: "11px 22px", borderRadius: 6, fontWeight: 700, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
              <span style={{ fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent }}>Read the breakdown →</span>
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
      <Stage ctx={ctx} decor={paperDecor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 18, paddingRight: 18, paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", borderTop: `3px solid ${p.text}` }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: n > 4 ? "12px 0" : "17px 0", borderBottom: `2px solid ${hexA(p.text, 0.14)}` }}>
                <span style={{ width: 58, flexShrink: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${body + 10} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.34, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <CheckIcon size={24} color={hexA(p.accent, 0.7)} />
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={paperDecor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 18, paddingRight: 18 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.16em" }} />}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 190px", gap: 28, alignItems: "start" }}>
            <div>
              {sectionLabel("The brief")}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 70 : 84, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.025em", color: p.text }} />
              <div style={{ width: 90, height: 3, background: p.accent, marginTop: 26 }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.54, color: p.muted }} />
            </div>
            <div style={{ background: p.surface, borderRadius: 8, padding: "22px 20px", borderTop: `5px solid ${p.accent}` }}>
              <div style={{ fontFamily: fonts.body, fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent, marginBottom: 12 }}>Snapshot</div>
              {["Challenge", "Approach", "Outcome"].map((s, i) => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < 2 ? `1px solid ${hexA(p.text, 0.12)}` : undefined }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: i === 0 ? p.accent : hexA(p.text, 0.14), color: i === 0 ? p.accentText : p.text, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: `calc(${12} * 1px * var(--slide-fs, 1))`, fontWeight: 800 }}>{i + 1}</span>
                  <span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.text }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={paperDecor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 18, paddingRight: 18 }}>
          <div style={{ background: p.bg, padding: 14, border: `2px solid ${hexA(p.text, 0.18)}`, borderRadius: 4 }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 350, 440), borderRadius: 2 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12 }}>
              <span style={{ fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>Figure {String(ctx.index).padStart(2, "0")}</span>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, color: p.muted }}>{stripMarkers(slide.kicker ?? "") || "Evidence"}</span>
            </div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 26, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 10, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={paperDecor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 18, paddingRight: 18 }}>
          <div style={{ display: "flex", gap: 26 }}>
            <span style={{ width: 8, background: p.accent, flexShrink: 0 }} />
            <div>
              {sectionLabel("Pull quote")}
              <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.18, letterSpacing: "-0.015em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}>
                <span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span>
                <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} />
              </div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={paperDecor} pad={78}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 18, paddingRight: 18 }}>
        <div style={{ background: p.text, color: p.bg, borderRadius: 6, padding: square ? "44px 40px" : "58px 50px" }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.accent} style={{ color: p.accent, marginBottom: 14, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.bg }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: hexA(p.bg, 0.76) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 32, background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 6, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Results Board                                                           */
/* -------------------------------------------------------------------------- */

export function ResultsBoard({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.06)} size={78} />
      <div style={{ position: "absolute", right: -150, top: -150, width: 440, height: 440, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.accent, 0.2)}, transparent 68%)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.12)} />;
  const metricChip = (label: string, value: string) => (
    <div style={{ background: hexA(p.surface, 0.78), border: `2px solid ${hexA(p.text, 0.1)}`, borderRadius: 18, padding: "16px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${38} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.muted }}>{label}</span>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", alignSelf: "flex-start", gap: 10, background: p.accent, color: p.accentText, padding: "9px 20px", borderRadius: 10, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 26 }}><SparkIcon size={18} color={p.accentText} />Results board</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 36 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "13px 26px", borderRadius: 12, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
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
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => {
              const full = i === 0 || (i === n - 1 && n % 2 === 0 && n > 2);
              return (
                <div key={i} style={{ gridColumn: full ? "1 / -1" : undefined, display: "flex", alignItems: "center", gap: 16, background: i === 0 ? p.accent : p.surface, color: i === 0 ? p.accentText : p.text, borderRadius: 20, padding: n > 4 ? "13px 18px" : "17px 20px", border: `2px solid ${i === 0 ? p.accent : hexA(p.text, 0.08)}` }}>
                  <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 24 : 28} * 1px * var(--slide-fs, 1))`, color: i === 0 ? p.accentText : p.accent, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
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
          <div style={{ background: p.surface, borderRadius: 28, padding: square ? "38px 36px" : "48px 44px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: hexA(p.accent, 0.16), color: p.accent, padding: "8px 16px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}><ClockIcon size={18} color={p.accent} />{show(ctx, slide.kicker) ? stripMarkers(slide.kicker ?? "") : `0${ctx.index + 1}`}</span>
              <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${64} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.35) }}>{String(ctx.index + 1).padStart(2, "0")}</span>
            </div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 86, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
            <div style={{ display: "flex", gap: 8, marginTop: 28 }}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} style={{ flex: 1, height: 10, borderRadius: 4, background: i < 5 ? p.accent : hexA(p.text, 0.12), opacity: i < 5 ? 0.9 - i * 0.12 : 1 }} />)}
            </div>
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
          <div style={{ position: "relative", background: p.surface, borderRadius: 28, padding: 16, border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 370, 470), borderRadius: 18 }} />
            <div style={{ position: "absolute", right: 30, bottom: 30, background: p.bg, borderRadius: 16, padding: "14px 20px", border: `2px solid ${hexA(p.accent, 0.5)}`, boxShadow: `0 14px 30px -22px rgba(0,0,0,0.5)` }}>
              <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${38} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1 }}>+{ctx.index * 2}×</div>
              <div style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.muted }}>the result</div>
            </div>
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
          <div style={{ background: p.text, color: p.bg, borderRadius: 28, padding: square ? "42px 38px" : "54px 46px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent }}>The takeaway</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.bg }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: hexA(p.bg, 0.72) }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 18 }}>
          {metricChip("before", "01")}{metricChip("system", "02")}{metricChip("after", "03")}
        </div>
        <div style={{ background: p.surface, borderRadius: 28, padding: square ? "40px 36px" : "52px 46px", border: `2px solid ${hexA(p.accent, 0.45)}` }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 90, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 14, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Build in Public                                                         */
/* -------------------------------------------------------------------------- */

export function BuildInPublic({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${hexA(p.accent, 0.07)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(p.accent, 0.07)} 1px, transparent 1px)`, backgroundSize: "48px 48px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: `repeating-linear-gradient(90deg, ${p.accent} 0px, ${p.accent} 24px, transparent 24px, transparent 40px)` }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} size={24} />
      <span style={{ fontFamily: fonts.body, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent, letterSpacing: "0.1em" }}>● LIVE · {pageLabel(ctx)}</span>
    </div>
  );
  const progress = (pct: number, label: string) => (
    <div style={{ marginTop: 26 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted, marginBottom: 8 }}><span>{label}</span><span style={{ color: p.accent }}>{pct}%</span></div>
      <div style={{ height: 14, borderRadius: 99, background: hexA(p.text, 0.1), overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${p.accent}, ${hexA(p.accent, 0.55)})` }} /></div>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <span style={{ background: p.accent, color: p.accentText, padding: "7px 14px", borderRadius: 8, fontFamily: fonts.body, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.08em" }}>BUILD LOG #01</span>
            <span style={{ border: `2px solid ${hexA(p.text, 0.2)}`, color: p.muted, padding: "6px 14px", borderRadius: 8, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700 }}>week 1</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          {progress(72, "Momentum this week")}
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "12px 24px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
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
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: hexA(p.surface, 0.8), borderRadius: 14, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${hexA(p.text, 0.1)}`, borderLeft: `6px solid ${p.accent}` }}>
                <span style={{ width: n > 4 ? 30 : 36, height: n > 4 ? 30 : 36, borderRadius: 8, background: hexA(p.accent, 0.18), color: p.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${n > 4 ? 16 : 19} * 1px * var(--slide-fs, 1))`, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.32, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <span style={{ width: 10, height: 10, borderRadius: 99, background: p.accent, flexShrink: 0 }} />
              </div>
            ))}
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
          <div style={{ background: hexA(p.surface, 0.82), borderRadius: 24, padding: square ? "38px 36px" : "48px 44px", border: `2px solid ${hexA(p.accent, 0.35)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, color: p.accent, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em" }}><ClockIcon size={20} color={p.accent} />LOG ENTRY {String(ctx.index + 1).padStart(2, "0")}</span>
              <span style={{ width: 38, height: 38, borderRadius: 10, background: hexA(p.accent, 0.16), display: "inline-flex", alignItems: "center", justifyContent: "center" }}><SparkIcon size={20} color={p.accent} /></span>
            </div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 86, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
            {progress(40 + (ctx.index * 12) % 50, "Progress")}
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
          <div style={{ background: p.surface, borderRadius: 20, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 18px", borderBottom: `2px solid ${hexA(p.text, 0.1)}` }}>
              <span style={{ width: 12, height: 12, borderRadius: 99, background: p.accent }} />
              <span style={{ width: 12, height: 12, borderRadius: 99, background: hexA(p.text, 0.22) }} />
              <span style={{ width: 12, height: 12, borderRadius: 99, background: hexA(p.text, 0.22) }} />
              <span style={{ marginLeft: 10, fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted }}>build-log / screenshot.png</span>
            </div>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 340, 440), borderRadius: 0 }} />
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
          <div style={{ background: p.surface, borderRadius: 24, padding: square ? "40px 38px" : "52px 46px", border: `2px solid ${hexA(p.accent, 0.4)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span><span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>Note to self</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: 10, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.surface, borderRadius: 24, padding: square ? "42px 38px" : "54px 46px", border: `2px solid ${p.accent}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}><span style={{ width: 12, height: 12, borderRadius: 99, background: p.accent }} /><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>Next milestone</span></div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
          {progress(86, "Almost there")}
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 28, background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 12, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
