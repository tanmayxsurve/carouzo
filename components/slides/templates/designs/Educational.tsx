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
  BookIcon,
  Brand,
  BrandRow,
  CheckIcon,
  CommentIcon,
  DotGrid,
  Kicker,
  LineGrid,
  SparkIcon,
  Stage,
  Swipe,
  displayHandle,
  imgHeight,
  show,
  type DesignProps,
} from "../designKit";

function listSizes(square: boolean, n: number) {
  return square
    ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
    : n <= 3 ? 34 : n === 4 ? 30 : n === 5 ? 26 : n === 6 ? 23 : 21;
}

/* -------------------------------------------------------------------------- */
/* 1. Explainer                                                               */
/* -------------------------------------------------------------------------- */

export function Explainer({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <DotGrid color={hexA(p.accent, 0.18)} size={42} dot={2.5} />
      <div style={{ position: "absolute", left: -120, top: -120, width: 340, height: 340, borderRadius: "50%", background: hexA(p.accent, 0.1) }} />
      <div style={{ position: "absolute", right: -140, bottom: -160, width: 380, height: 380, borderRadius: "50%", border: `3px solid ${hexA(p.accent, 0.2)}` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.08)} />;
  const chip = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: p.surface, border: `2px solid ${hexA(p.accent, 0.35)}`, color: p.accent, padding: "8px 16px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}><BookIcon size={18} color={p.accent} />{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: 24 }}>{chip("Explainer")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 36 }}>
            {["1", "2", "3", "4"].map((n, i) => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ width: 48, height: 48, borderRadius: 16, background: i === 0 ? p.accent : p.surface, color: i === 0 ? p.accentText : p.text, border: `2px solid ${i === 0 ? p.accent : hexA(p.text, 0.1)}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))` }}>{n}</span>
                {i < 3 && <span style={{ width: 26, height: 2, background: hexA(p.accent, 0.45) }} />}
              </div>
            ))}
            <span style={{ marginLeft: 8, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent }}>Swipe →</span>
          </div>
          {handle && <div style={{ marginTop: 30 }}><span style={{ background: p.text, color: p.bg, padding: "11px 22px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))` }}>{handle}</span></div>}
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
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <span style={{ width: n > 4 ? 40 : 48, height: n > 4 ? 40 : 48, borderRadius: 16, background: i === 0 ? p.accent : p.surface, color: i === 0 ? p.accentText : p.accent, border: `2px solid ${i === 0 ? p.accent : hexA(p.accent, 0.3)}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 19 : 22} * 1px * var(--slide-fs, 1))` }}>{i + 1}</span>
                  {i < n - 1 && <span style={{ width: 2, height: 14, background: hexA(p.accent, 0.25) }} />}
                </div>
                <div style={{ flex: 1, background: p.surface, borderRadius: 22, padding: n > 4 ? "14px 20px" : "18px 22px", border: `2px solid ${hexA(p.text, 0.07)}`, boxShadow: `0 16px 34px -30px ${hexA(p.text, 0.5)}` }}>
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
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>{chip("The big idea")}<span style={{ flex: 1, height: 2, background: hexA(p.accent, 0.25) }} /></div>
          <div style={{ background: p.surface, borderRadius: 32, padding: square ? "38px 36px" : "48px 44px", border: `2px solid ${hexA(p.text, 0.07)}`, boxShadow: `0 26px 60px -44px ${hexA(p.text, 0.55)}` }}>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0" }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: i === 0 ? p.accent : hexA(p.accent, 0.3) }} />)}<span style={{ flex: 1, height: 2, background: hexA(p.accent, 0.2) }} /></div>
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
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
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 390, 500), borderRadius: 34, border: `6px solid ${p.surface}` }} />
            <div style={{ position: "absolute", left: 24, top: 24, background: p.bg, color: p.accent, padding: "9px 16px", borderRadius: 999, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", boxShadow: "0 10px 24px -18px rgba(0,0,0,0.5)" }}>EXAMPLE</div>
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
          <div style={{ background: p.surface, borderRadius: 34, padding: square ? "42px 40px" : "54px 48px", border: `2px solid ${hexA(p.accent, 0.35)}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}><span style={{ width: 44, height: 44, borderRadius: 16, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CommentIcon size={22} color={p.accentText} /></span><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>Key takeaway</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: 14, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.surface, borderRadius: 34, padding: square ? "44px 40px" : "58px 50px", border: `2px solid ${hexA(p.accent, 0.4)}`, boxShadow: `0 30px 70px -46px ${hexA(p.text, 0.55)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}><span style={{ width: 52, height: 52, borderRadius: 18, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={26} /></span>{chip("Quick recap")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Deep Dive                                                               */
/* -------------------------------------------------------------------------- */

export function DeepDive({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.045)} size={76} />
      <div style={{ position: "absolute", left: 74, top: 0, bottom: 0, width: 2, background: hexA(p.accent, 0.28) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: p.accent }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} />
      <span style={{ fontFamily: fonts.body, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: p.muted }}>Deep dive · ch. {String(ctx.index + 1).padStart(2, "0")}</span>
    </div>
  );
  const marginNote = (label: string, value: string) => (
    <div style={{ borderTop: `2px solid ${p.text}`, paddingTop: 14 }}>
      <div style={{ fontSize: `calc(${17} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, lineHeight: 1.42, color: p.muted, fontStyle: "italic" }}>{value}</div>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 26 }}>
            <span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.18em", textTransform: "uppercase", color: p.accent }}>The complete guide</span>
            <span style={{ flex: 1, height: 2, background: hexA(p.text, 0.2) }} />
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.025em", color: p.text }} />
          <div style={{ width: 110, height: 4, background: p.accent, marginTop: 28 }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted, maxWidth: 800 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 38 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "12px 24px", borderRadius: 4, fontWeight: 700, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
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
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28, paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 22, padding: n > 4 ? "12px 0" : "16px 0", borderTop: `2px solid ${hexA(p.text, 0.16)}` }}>
                <span style={{ width: 58, flexShrink: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${body + 10} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.4, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 210px", gap: 32, alignItems: "start" }}>
            <div>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.16em" }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 70 : 84, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.025em", color: p.text }} />
              <div style={{ width: 90, height: 3, background: p.accent, marginTop: 24 }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 22, fontSize: `calc(${square ? 27 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted }} />
            </div>
            <div style={{ paddingTop: 8 }}>
              {marginNote("Definition", "One clear idea per slide, explained with depth.")}
              <div style={{ height: 22 }} />
              {marginNote("Remember", "Structure beats decoration.")}
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ background: p.bg, padding: 14, border: `2px solid ${hexA(p.text, 0.16)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 350, 440) }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12 }}>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>Figure {String(ctx.index).padStart(2, "0")}</span>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, color: p.muted, fontStyle: "italic" }}>{stripMarkers(slide.kicker ?? "") || "Illustration"}</span>
            </div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 24, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 56 : 66, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 10, fontSize: `calc(${square ? 26 : 29} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
          <div style={{ display: "flex", gap: 26 }}>
            <span style={{ width: 8, background: p.accent, flexShrink: 0 }} />
            <div>
              <div style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</div>
              <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 82, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.18, letterSpacing: "-0.015em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: p.muted }} /></div>
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor} pad={78}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 28 }}>
        <div style={{ background: p.text, color: p.bg, borderRadius: 6, padding: square ? "42px 38px" : "54px 46px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}><SparkIcon size={22} color={p.accent} /><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent }}>End of chapter</span></div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.accent} style={{ color: p.accent, marginBottom: 12, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.bg }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: hexA(p.bg, 0.76) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "13px 26px", borderRadius: 6, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
