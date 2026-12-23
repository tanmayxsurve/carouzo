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
  HandlePill,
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
  const body = square
    ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
    : n <= 3 ? 34 : n === 4 ? 30 : n === 5 ? 26 : n === 6 ? 23 : 21;
  return { body };
}

/* -------------------------------------------------------------------------- */
/* 1. Step Cards                                                              */
/* -------------------------------------------------------------------------- */

export function StepCards({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.045)} size={64} />
      <div style={{ position: "absolute", right: -140, top: -140, width: 440, height: 440, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.accent, 0.22)}, transparent 68%)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.08)} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
            <span style={{ width: 52, height: 52, borderRadius: 16, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }}>01</span>
            <span style={{ width: 58, height: 3, background: hexA(p.accent, 0.4) }} />
            <span style={{ width: 52, height: 52, borderRadius: 16, background: p.surface, color: p.text, border: `2px solid ${hexA(p.text, 0.12)}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }}>02</span>
            <span style={{ width: 58, height: 3, background: hexA(p.accent, 0.4) }} />
            <span style={{ width: 52, height: 52, borderRadius: 16, background: p.surface, color: p.text, border: `2px solid ${hexA(p.text, 0.12)}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }}>03</span>
            <span style={{ width: 58, height: 3, background: hexA(p.accent, 0.4) }} />
            <span style={{ width: 52, height: 52, borderRadius: 16, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }}>04</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 108, 60, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 30, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 42 }}>
            {handle && <HandlePill ctx={ctx} />}
            <Swipe ctx={ctx} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const { body } = listSizes(square, n);
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 20 : 30 }} />
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: n > 4 ? 12 : 18 }}>
            <span style={{ position: "absolute", left: 31, top: 32, bottom: 32, width: 4, borderRadius: 99, background: hexA(p.accent, 0.25) }} />
            {bullets.map((b, i) => (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 22 }}>
                <span style={{ width: 66, height: 66, borderRadius: "50%", background: p.accent, color: p.accentText, border: `6px solid ${p.bg}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, flexShrink: 0, zIndex: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <div style={{ flex: 1, background: p.surface, borderRadius: 22, padding: n > 4 ? "16px 24px" : "20px 26px", border: `2px solid ${hexA(p.text, 0.07)}`, boxShadow: `0 18px 38px -30px ${hexA(p.text, 0.55)}` }}>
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
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.surface, borderRadius: 34, padding: square ? "44px 42px" : "58px 52px", border: `2px solid ${hexA(p.text, 0.08)}`, overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -22, top: -48, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${square ? 230 : 270} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.12), letterSpacing: "-0.06em" }}>{String(ctx.index + 1).padStart(2, "0")}</div>
            <div style={{ position: "relative" }}>
              {show(ctx, slide.kicker) && <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: p.accent, color: p.accentText, padding: "9px 20px", borderRadius: 999, marginBottom: 22 }}><ClockIcon size={20} color={p.accentText} /><T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Step label" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase" }} /></div>}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 90, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 28, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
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
          <div style={{ position: "relative" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 390, 500), borderRadius: 34 }} />
            <span style={{ position: "absolute", left: 24, bottom: 24, background: p.accent, color: p.accentText, padding: "12px 24px", borderRadius: 16, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))` }}>Step {String(ctx.index + 1).padStart(2, "0")}</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginTop: 32, marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 60 : 70, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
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
          <div style={{ borderLeft: `10px solid ${p.accent}`, paddingLeft: square ? 32 : 42, paddingTop: 12, paddingBottom: 12 }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${118} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 70 }}>&ldquo;</div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 86, 48, 34, 1.5)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 34 }}>
              <span style={{ width: 42, height: 42, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={22} /></span>
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} />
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
        <div style={{ background: p.text, color: p.bg, borderRadius: 36, padding: square ? "46px 42px" : "60px 54px" }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 26 }}><ArrowIcon size={34} /></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={p.accent} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 82 : 96, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.bg }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: hexA(p.bg, 0.72) }} />
          {handle && <div style={{ display: "inline-flex", marginTop: 34, background: p.accent, color: p.accentText, padding: "16px 30px", borderRadius: 16, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${30} * 1px * var(--slide-fs, 1))` }}>{handle}</div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Playbook                                                                */
/* -------------------------------------------------------------------------- */

export function Playbook({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const frame = (
    <>
      <LineGrid color={hexA(p.accent, 0.09)} size={54} />
      <div style={{ position: "absolute", inset: 24, border: `2px solid ${hexA(p.text, 0.14)}`, pointerEvents: "none" }} />
      {[
        { top: 16, left: 16, borderLeft: `5px solid ${p.accent}`, borderTop: `5px solid ${p.accent}` },
        { top: 16, right: 16, borderRight: `5px solid ${p.accent}`, borderTop: `5px solid ${p.accent}` },
        { bottom: 16, left: 16, borderLeft: `5px solid ${p.accent}`, borderBottom: `5px solid ${p.accent}` },
        { bottom: 16, right: 16, borderRight: `5px solid ${p.accent}`, borderBottom: `5px solid ${p.accent}` },
      ].map((s, i) => (
        <span key={i} style={{ position: "absolute", width: 34, height: 34, pointerEvents: "none", ...s }} />
      ))}
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, fontFamily: fonts.body, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: hexA(p.text, 0.65) }}>
      <Brand ctx={ctx} size={23} />
      <span style={{ color: p.accent }}>PLAYBOOK / {pageLabel(ctx)}</span>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={frame} pad={74}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", border: `2px solid ${p.accent}`, color: p.accent, padding: "8px 16px", fontFamily: fonts.body, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 30 }}>FIELD MANUAL — VOL. 01</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }}>
            <span style={{ width: 80, height: 3, background: p.accent }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted, maxWidth: 760 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ border: `2px solid ${p.text}`, color: p.text, padding: "12px 24px", fontFamily: fonts.body, fontWeight: 700, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.06em" }}>{handle}</span>}
            <Swipe ctx={ctx} style={{ fontSize: `calc(${24} * 1px * var(--slide-fs, 1))` }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const { body } = listSizes(square, n);
    return (
      <Stage ctx={ctx} decor={frame} pad={74}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))` }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 28 }} />
          <div style={{ display: "flex", flexDirection: "column", borderTop: `2px solid ${hexA(p.accent, 0.5)}` }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: n > 4 ? "13px 0" : "18px 0", borderBottom: `2px solid ${hexA(p.text, 0.12)}` }}>
                <span style={{ width: 84, flexShrink: 0, fontFamily: fonts.body, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.1em", color: p.accent }}>STEP {String(i + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.32, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <span style={{ width: 28, height: 28, border: `2px solid ${hexA(p.accent, 0.7)}`, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={18} color={p.accent} /></span>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={frame} pad={74}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: hexA(p.surface, 0.72), border: `2px solid ${hexA(p.text, 0.16)}`, padding: square ? "38px 36px" : "48px 44px", position: "relative" }}>
            <div style={{ position: "absolute", top: -16, left: 30, background: p.accent, color: p.accentText, padding: "6px 16px", fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>FIELD NOTE {String(ctx.index + 1).padStart(2, "0")}</div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))` }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 26, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
            <div style={{ display: "flex", gap: 8, marginTop: 30 }}>
              {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} style={{ width: i === 0 ? 42 : 14, height: 6, background: i === 0 ? p.accent : hexA(p.text, 0.16) }} />)}
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={frame} pad={74}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", padding: 16, border: `2px solid ${hexA(p.accent, 0.55)}`, background: hexA(p.surface, 0.5) }}>
            <span style={{ position: "absolute", left: -18, top: "50%", width: 34, height: 2, background: p.accent }} />
            <span style={{ position: "absolute", right: -18, top: "50%", width: 34, height: 2, background: p.accent }} />
            <span style={{ position: "absolute", top: -18, left: "50%", height: 34, width: 2, background: p.accent }} />
            <span style={{ position: "absolute", bottom: -18, left: "50%", height: 34, width: 2, background: p.accent }} />
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 480) }} />
            <span style={{ position: "absolute", right: 26, top: 26, background: p.bg, color: p.accent, padding: "7px 14px", fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.1em" }}>FIG. {String(ctx.index + 1).padStart(2, "0")}</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginTop: 32, marginBottom: 10, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))` }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 26 : 29} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={frame} pad={74}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ width: 10, background: p.accent, flexShrink: 0 }} />
            <div>
              <div style={{ fontFamily: fonts.heading, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.6, color: p.accent, height: 64 }}>&ldquo;</div>
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.14, letterSpacing: "-0.02em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}>
                <span style={{ width: 30, height: 2, background: p.accent }} />
                <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontFamily: fonts.body, fontSize: `calc(${23} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.muted }} />
              </div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={frame} pad={74}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: hexA(p.surface, 0.8), border: `2px solid ${p.accent}`, padding: square ? "40px 38px" : "52px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: fonts.body, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", color: p.accent, marginBottom: 24 }}>
            <span>&gt;_</span><span>EXECUTE NEXT</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))` }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 32, background: p.accent, color: p.accentText, padding: "14px 26px", fontFamily: fonts.body, fontWeight: 700, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Action Checklist                                                        */
/* -------------------------------------------------------------------------- */

export function ActionChecklist({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const paper = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 58px, ${hexA(p.text, 0.055)} 58px, ${hexA(p.text, 0.055)} 60px)` }} />
      <div style={{ position: "absolute", left: 74, top: 0, bottom: 0, width: 3, background: hexA(p.accent, 0.28) }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: p.surface, border: `2px solid ${hexA(p.text, 0.12)}`, borderRadius: 10, padding: "7px 16px", fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted }}><ClockIcon size={20} color={p.muted} />{pageLabel(ctx)}</span>
    </div>
  );
  const clip = (
    <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 190, height: 44, background: p.accent, borderRadius: "0 0 18px 18px", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
      <span style={{ width: 72, height: 10, borderRadius: 99, background: hexA(p.accentText, 0.65) }} />
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.bg, border: `3px solid ${p.text}`, borderRadius: 28, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${hexA(p.accent, 0.75)}` }}>
            {clip}
            <div style={{ marginTop: 14 }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 34 }}>
                {handle && <HandlePill ctx={ctx} style={{ background: p.text, color: p.bg }} />}
                <Swipe ctx={ctx} />
              </div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const { body } = listSizes(square, n);
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 8 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, background: hexA(p.surface, 0.75), borderRadius: 14, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
                <span style={{ width: n > 4 ? 34 : 40, height: n > 4 ? 34 : 40, borderRadius: 8, border: `3px solid ${p.accent}`, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: p.bg }}><CheckIcon size={n > 4 ? 20 : 24} color={p.accent} /></span>
                <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.bg, border: `3px solid ${p.text}`, borderRadius: 26, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${hexA(p.accent, 0.75)}`, position: "relative" }}>
            {clip}
            <div style={{ marginTop: 14 }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28, color: p.accent, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, fontWeight: 700 }}><CheckIcon size={24} color={p.accent} /> Mark it done</div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", alignSelf: "center", background: p.bg, padding: "16px 16px 54px", border: `2px solid ${hexA(p.text, 0.2)}`, boxShadow: `0 26px 50px -34px ${hexA(p.text, 0.65)}`, transform: "rotate(-1.4deg)", width: "100%" }}>
            <span style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%) rotate(2deg)", width: 120, height: 32, background: hexA(p.accent, 0.55), opacity: 0.85 }} />
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 350, 440) }} />
            <div style={{ position: "absolute", left: 18, right: 18, bottom: 12, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, color: p.muted, fontFamily: fonts.body }}>step {String(ctx.index + 1).padStart(2, "0")} — {stripMarkers(slide.kicker ?? "") || "add a note"}</div>
          </div>
          <div style={{ marginTop: 34 }}>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={paper} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.accent, color: p.accentText, borderRadius: 8, padding: square ? "44px 40px" : "56px 48px", transform: "rotate(-0.8deg)", boxShadow: `0 26px 46px -34px ${hexA(p.text, 0.7)}` }}>
            <span style={{ position: "absolute", top: -14, left: 38, width: 96, height: 28, background: hexA(p.bg, 0.6), transform: "rotate(-3deg)" }} />
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${120} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accentText, height: 68, opacity: 0.6 }}>&ldquo;</div>
            <T ctx={ctx} field="headline" hl={p.accentText} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.02em", color: p.accentText }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}>
              <span style={{ width: 38, height: 38, borderRadius: 10, border: `3px solid ${p.accentText}`, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} color={p.accentText} /></span>
              <T ctx={ctx} field="quoteAuthor" hl={p.accentText} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: hexA(p.accentText, 0.85) }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={paper} pad={78}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.bg, border: `3px solid ${p.text}`, borderRadius: 26, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${hexA(p.accent, 0.75)}`, position: "relative" }}>
          {clip}
          <div style={{ marginTop: 14 }}>
            <span style={{ width: 72, height: 72, borderRadius: 18, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 22 }}><CheckIcon size={40} /></span>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
            {handle && <div style={{ display: "inline-flex", marginTop: 30 }}><HandlePill ctx={ctx} style={{ background: p.text, color: p.bg }} /></div>}
          </div>
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Framework Grid                                                          */
/* -------------------------------------------------------------------------- */

export function FrameworkGrid({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.06)} size={90} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: hexA(p.accent, 0.18) }} />
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, background: hexA(p.accent, 0.18) }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.1)} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative" }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 10, border: `2px solid ${p.accent}`, color: p.accent, padding: "8px 18px", borderRadius: 8, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 26 }}>The Framework</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 106, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 800 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <Swipe ctx={ctx} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const body = square
      ? n <= 3 ? 27 : n === 4 ? 25 : n === 5 ? 23 : 21
      : n <= 3 ? 32 : n === 4 ? 30 : n === 5 ? 27 : 24;
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 76, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 24 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: n > 4 ? 12 : 16 }}>
            {bullets.map((b, i) => {
              const lastOdd = i === n - 1 && n % 2 === 1;
              return (
                <div key={i} style={{ gridColumn: lastOdd ? "1 / -1" : undefined, position: "relative", background: p.surface, borderRadius: 22, padding: n > 4 ? "16px 20px" : "20px 22px", border: `2px solid ${hexA(p.text, 0.08)}`, boxShadow: `0 18px 34px -30px ${hexA(p.text, 0.55)}`, display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1.1, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.32, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                  <span style={{ position: "absolute", right: 14, bottom: 10, width: 18, height: 18, borderRight: `3px solid ${hexA(p.accent, 0.35)}`, borderBottom: `3px solid ${hexA(p.accent, 0.35)}` }} />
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
          <div style={{ background: p.bg, borderRadius: 30, border: `2px solid ${hexA(p.text, 0.12)}`, padding: square ? "42px 40px" : "56px 50px", boxShadow: `0 30px 60px -44px ${hexA(p.text, 0.6)}`, position: "relative" }}>
            {["01", "02", "03", "04"].map((num, i) => (
              <span key={num} style={{ position: "absolute", fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, color: hexA(p.accent, 0.55), ...(i === 0 ? { top: 18, left: 22 } : i === 1 ? { top: 18, right: 22 } : i === 2 ? { bottom: 18, left: 22 } : { bottom: 18, right: 22 }) }}>{num}</span>
            ))}
            <div style={{ textAlign: "center" }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 86, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.03em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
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
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 20, alignItems: "stretch" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 390, 500), borderRadius: 26 }} />
            <div style={{ background: p.surface, borderRadius: 26, padding: "28px 24px", border: `2px solid ${hexA(p.text, 0.08)}`, display: "flex", flexDirection: "column", justifyContent: "center" }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))` }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 46 : 52, 34, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.1, letterSpacing: "-0.02em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 14, fontSize: `calc(${square ? 24 : 26} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.accent, color: p.accentText, borderRadius: 30, padding: square ? "42px 40px" : "56px 50px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${124} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accentText, height: 68, opacity: 0.6 }}>&ldquo;</div>
              <span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.7 }}>Principle</span>
            </div>
            <T ctx={ctx} field="headline" hl={p.accentText} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.025em", color: p.accentText }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}>
              <span style={{ width: 40, height: 3, background: p.accentText }} />
              <T ctx={ctx} field="quoteAuthor" hl={p.accentText} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: hexA(p.accentText, 0.85) }} />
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
        <div style={{ background: p.surface, borderRadius: 32, padding: square ? "44px 40px" : "58px 50px", border: `2px solid ${hexA(p.text, 0.1)}`, boxShadow: `0 30px 60px -44px ${hexA(p.text, 0.6)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: p.accent, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 18 }}><span style={{ width: 34, height: 34, borderRadius: 8, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={20} /></span>Next step</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 12, fontWeight: 800, fontSize: `calc(${29} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
