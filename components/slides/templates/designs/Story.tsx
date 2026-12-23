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
  HeartIcon,
  Kicker,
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
/* 1. Founder Story                                                           */
/* -------------------------------------------------------------------------- */

export function FounderStory({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const coverDecor = (
    <>
      <ImageSlot ctx={ctx} style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(8,8,8,0.35) 0%, rgba(8,8,8,0.12) 34%, rgba(8,8,8,0.82) 100%)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.bg, 0.16)} pillBorder={hexA(p.text, 0.2)} />;
  const darkHeader = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} color="#fff" />
      <Page ctx={ctx} color="rgba(255,255,255,0.78)" />
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={coverDecor}>
        {darkHeader}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: 18 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl="#fff" style={{ color: "#fff", marginBottom: 16, letterSpacing: "0.2em" }} />}
          <T ctx={ctx} field="headline" hl="#FFD27A" placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 104, 58, 24, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.025em", color: "#fff" }} />
          <div style={{ width: 90, height: 3, background: "#fff", opacity: 0.7, marginTop: 26 }} />
          <T ctx={ctx} field="body" hl="#FFD27A" placeholder="A short promise (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: "rgba(255,255,255,0.84)", maxWidth: 800 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34 }}>
            {handle && <span style={{ background: "#fff", color: "#111", padding: "13px 26px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 600 }}>Swipe →</span>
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
      <Stage ctx={ctx}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, letterSpacing: "0.2em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 28 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 24, padding: n > 4 ? "11px 0" : "15px 0", borderTop: `2px solid ${hexA(p.text, 0.16)}` }}>
                <span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${body + 12} * 1px * var(--slide-fs, 1))`, color: p.accent, width: 46, flexShrink: 0, lineHeight: 1 }}>{i + 1}.</span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.36, color: p.text, fontFamily: fonts.body }}><Highlighted text={b} hl={p.accent} /></span>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 18, letterSpacing: "0.2em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.text }} />
          <div style={{ width: 110, height: 3, background: p.accent, marginTop: 30 }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 28, fontSize: `calc(${square ? 31 : 35} * 1px * var(--slide-fs, 1))`, lineHeight: 1.6, color: p.muted, maxWidth: 840, fontFamily: fonts.body }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 400, 510), borderRadius: 6 }} />
          <div style={{ display: "flex", alignItems: "flex-start", gap: 22, marginTop: 28 }}>
            <span style={{ width: 64, flexShrink: 0, paddingTop: 6 }}>{show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, lineHeight: 1.35, letterSpacing: "0.16em" }} />}</span>
            <div style={{ flex: 1 }}>
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${150} * 1px * var(--slide-fs, 1))`, lineHeight: 0.5, color: p.accent, height: 82 }}>&ldquo;</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 18, letterSpacing: "0.2em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.5)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.16, letterSpacing: "-0.02em", color: p.text }} />
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 36 }}>
            <span style={{ width: 44, height: 2, background: p.accent }} />
            <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontFamily: fonts.body, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.muted }} />
            <span style={{ width: 44, height: 2, background: p.accent }} />
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.text, color: p.bg, borderRadius: 10, padding: square ? "46px 42px" : "60px 54px", position: "relative", overflow: "hidden" }}>
          <span style={{ position: "absolute", right: -24, bottom: -70, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${320} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.2) }}>&rdquo;</span>
          <div style={{ position: "relative" }}>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.accent} style={{ color: p.accent, marginBottom: 16, letterSpacing: "0.2em" }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.bg }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: hexA(p.bg, 0.76) }} />
            {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 34, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
          </div>
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Journey Timeline                                                        */
/* -------------------------------------------------------------------------- */

export function JourneyTimeline({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const glow = (
    <>
      <div style={{ position: "absolute", left: -180, top: -180, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.accent, 0.25)}, transparent 68%)` }} />
      <div style={{ position: "absolute", right: -160, bottom: -200, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.text, 0.12)}, transparent 68%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.1)} 1.5px, transparent 1.5px)`, backgroundSize: "38px 38px", opacity: 0.5 }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.surface, 0.7)} pillBorder={hexA(p.text, 0.12)} />;
  const stageChip = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9, background: hexA(p.accent, 0.16), border: `2px solid ${hexA(p.accent, 0.45)}`, color: p.accent, borderRadius: 999, padding: "8px 18px", fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}><SparkIcon size={18} color={p.accent} />{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={glow}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 30 }}>
            {["Before", "Turning point", "Lesson"].map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: i === 1 ? p.accent : hexA(p.surface, 0.8), color: i === 1 ? p.accentText : p.text, padding: "10px 18px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 700, border: `2px solid ${i === 1 ? p.accent : hexA(p.text, 0.14)}` }}><span style={{ width: 9, height: 9, borderRadius: 99, background: i === 1 ? p.accentText : p.accent }} />{s}</span>
                {i < 2 && <span style={{ width: 26, height: 2, background: hexA(p.accent, 0.5) }} />}
              </div>
            ))}
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 106, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ background: p.accent, color: p.accentText, padding: "13px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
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
      <Stage ctx={ctx} decor={glow}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 28 }} />
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: n > 4 ? 12 : 16 }}>
            <span style={{ position: "absolute", left: 18, top: 24, bottom: 24, width: 3, background: `linear-gradient(${p.accent}, ${hexA(p.accent, 0.15)})` }} />
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 22 }}>
                <span style={{ width: 39, height: 39, borderRadius: "50%", background: p.accent, border: `5px solid ${p.bg}`, flexShrink: 0, zIndex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", color: p.accentText, fontSize: `calc(${16} * 1px * var(--slide-fs, 1))`, fontWeight: 800 }}>{i + 1}</span>
                <div style={{ flex: 1, background: hexA(p.surface, 0.72), borderRadius: 20, padding: n > 4 ? "14px 22px" : "18px 24px", border: `2px solid ${hexA(p.text, 0.09)}` }}>
                  <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.32, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={glow}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
            <span style={{ width: 46, height: 46, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))` }}>{String(ctx.index + 1).padStart(2, "0")}</span>
            <span style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${p.accent}, transparent)` }} />
            {stageChip("Chapter")}
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 28, 1.32)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.54, color: p.muted, maxWidth: 840 }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={glow}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 390, 500), borderRadius: 30, border: `2px solid ${hexA(p.text, 0.14)}` }} />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, background: hexA(p.bg, 0.86), backdropFilter: "blur(8px)", borderRadius: 18, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ width: 34, height: 34, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><HeartIcon size={18} /></span>
              <span style={{ fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.text }}>{stripMarkers(slide.kicker ?? "") || "Turning point"}</span>
            </div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 28, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={glow}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: `linear-gradient(145deg, ${hexA(p.accent, 0.22)}, ${hexA(p.surface, 0.75)})`, borderRadius: 34, padding: square ? "42px 40px" : "56px 50px", border: `2px solid ${hexA(p.accent, 0.45)}`, boxShadow: `0 30px 70px -42px ${hexA(p.accent, 0.8)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><SparkIcon size={34} color={p.accent} /><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent }}>The lesson</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 34 }}>
              <span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span>
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={glow}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
          <span style={{ width: 46, height: 46, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={24} /></span>
          <span style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${p.accent}, transparent)` }} />
        </div>
        {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
        <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 82 : 96, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
        <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
        {handle && <div style={{ display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 12, marginTop: 34, background: p.accent, color: p.accentText, padding: "15px 30px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${29} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Journey Notes                                                           */
/* -------------------------------------------------------------------------- */

export function JourneyNotes({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const paper = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 61px, ${hexA(p.text, 0.075)} 61px, ${hexA(p.text, 0.075)} 63px)` }} />
      <div style={{ position: "absolute", left: 86, top: 0, bottom: 0, width: 3, background: hexA(p.accent, 0.35) }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 22, background: hexA(p.text, 0.04) }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} />
      <span style={{ fontFamily: fonts.body, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent, letterSpacing: "0.08em" }}>{pageLabel(ctx)}</span>
    </div>
  );
  const tape = (style: React.CSSProperties) => <span style={{ position: "absolute", width: 104, height: 30, background: hexA(p.accent, 0.4), opacity: 0.8, ...style }} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ position: "relative", alignSelf: "flex-start", marginBottom: 22 }}>
            {show(ctx, slide.kicker) && <div style={{ borderBottom: `4px solid ${p.accent}`, paddingBottom: 6 }}><Kicker ctx={ctx} style={{ marginBottom: 0, letterSpacing: "0.14em" }} /></div>}
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted, maxWidth: 780 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ border: `2px solid ${p.text}`, borderRadius: 10, padding: "11px 22px", fontWeight: 700, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))`, color: p.text }}>{handle}</span>}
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
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28, paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10, letterSpacing: "0.14em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 8 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: n > 4 ? "8px 0" : "11px 0", borderBottom: `2px dashed ${hexA(p.text, 0.14)}` }}>
                <span style={{ width: n > 4 ? 30 : 36, height: n > 4 ? 30 : 36, borderRadius: "50%", border: `3px solid ${p.accent}`, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: p.accent, fontWeight: 800, fontSize: `calc(${n > 4 ? 17 : 20} * 1px * var(--slide-fs, 1))` }}>{i + 1}</span>
                <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.34, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ position: "relative", background: hexA(p.bg, 0.82), border: `2px solid ${hexA(p.text, 0.14)}`, borderRadius: 6, padding: square ? "38px 36px" : "48px 44px", boxShadow: `0 24px 44px -36px ${hexA(p.text, 0.6)}` }}>
            {tape({ top: -14, right: 34, transform: "rotate(3deg)" })}
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.14em" }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.1, letterSpacing: "-0.02em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.58, color: p.muted }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ position: "relative", background: p.bg, padding: 14, borderRadius: 4, border: `2px solid ${hexA(p.text, 0.16)}`, boxShadow: `0 26px 46px -34px ${hexA(p.text, 0.65)}`, transform: "rotate(1deg)" }}>
            {tape({ top: -15, left: "50%", transform: "translateX(-50%) rotate(-2deg)" })}
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 340, 430), borderRadius: 2 }} />
            <div style={{ paddingTop: 14, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, color: p.muted, fontStyle: "italic" }}>{stripMarkers(slide.kicker ?? "") || "a moment worth keeping"}</div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 30, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 56 : 66, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 10, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ position: "relative", background: hexA(p.accent, 0.16), borderLeft: `8px solid ${p.accent}`, borderRadius: 4, padding: square ? "38px 36px" : "48px 44px" }}>
            {tape({ top: -14, left: 36, transform: "rotate(-4deg)" })}
            <div style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</div>
            <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.18, letterSpacing: "-0.015em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}>
              <span style={{ width: 34, height: 2, background: p.accent }} />
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={paper} pad={78}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
        <div style={{ position: "relative", background: p.bg, border: `2px solid ${p.text}`, borderRadius: 8, padding: square ? "40px 38px" : "52px 46px", boxShadow: `10px 10px 0 ${hexA(p.accent, 0.65)}` }}>
          {tape({ top: -14, right: 38, transform: "rotate(4deg)" })}
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.14em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
