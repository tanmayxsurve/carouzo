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
  BrandRow,
  CommentIcon,
  HandlePill,
  Kicker,
  Stage,
  StarIcon,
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
/* 1. Quote Spotlight                                                         */
/* -------------------------------------------------------------------------- */

export function QuoteSpotlight({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", left: "50%", top: -260, width: 760, height: 980, transform: "translateX(-50%)", background: `radial-gradient(ellipse at top, ${hexA(p.accent, 0.32)}, ${hexA(p.accent, 0.07)} 48%, transparent 72%)`, clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)", opacity: 0.9 }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.11)} 1.5px, transparent 1.5px)`, backgroundSize: "40px 40px", opacity: 0.4 }} />
      <div style={{ position: "absolute", left: "50%", bottom: -190, width: 620, height: 380, transform: "translateX(-50%)", borderRadius: "50%", background: `radial-gradient(ellipse, ${hexA(p.accent, 0.16)}, transparent 68%)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.surface, 0.7)} pillBorder={hexA(p.text, 0.14)} />;
  const eyebrow = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, color: p.accent, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase" }}><span style={{ width: 26, height: 2, background: p.accent }} />{label}<span style={{ width: 26, height: 2, background: p.accent }} /></span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ marginBottom: 22 }}>{eyebrow("Quote spotlight")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 86 : 100, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.025em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted, maxWidth: 760 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 38 }}>
            {handle && <HandlePill ctx={ctx} style={{ boxShadow: `0 14px 34px -16px ${hexA(p.accent, 0.9)}` }} />}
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
          <div style={{ textAlign: "center", marginBottom: n > 4 ? 18 : 26 }}>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.text }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, background: hexA(p.surface, 0.72), borderRadius: 999, padding: n > 4 ? "12px 22px" : "16px 26px", border: `2px solid ${hexA(p.accent, 0.25)}` }}>
                <span style={{ width: n > 4 ? 34 : 40, height: n > 4 ? 34 : 40, borderRadius: "50%", background: hexA(p.accent, 0.18), color: p.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><StarIcon size={n > 4 ? 17 : 20} color={p.accent} /></span>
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
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ marginBottom: 20 }}>{eyebrow("The argument")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 90, 50, 28, 1.32)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.1, letterSpacing: "-0.02em", color: p.text }} />
          <div style={{ width: 70, height: 3, background: p.accent, marginTop: 28 }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted, maxWidth: 800 }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", padding: 12, borderRadius: 999, background: `linear-gradient(160deg, ${hexA(p.accent, 0.55)}, ${hexA(p.text, 0.12)})`, alignSelf: "center", width: "100%" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 360, 470), borderRadius: 999 }} />
          </div>
          <div style={{ textAlign: "center", marginTop: 28 }}>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.025em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${190} * 1px * var(--slide-fs, 1))`, lineHeight: 0.5, color: p.accent, height: 100 }}>&ldquo;</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 16 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 48, 34, 1.5)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.14, letterSpacing: "-0.02em", color: p.text }} />
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 38, background: hexA(p.surface, 0.75), border: `2px solid ${hexA(p.accent, 0.35)}`, padding: "12px 26px", borderRadius: 999 }}>
            <StarIcon size={19} color={p.accent} />
            <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: p.text }} />
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        <div style={{ width: 66, height: 66, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 24, boxShadow: `0 16px 40px -16px ${hexA(p.accent, 0.9)}` }}><ArrowIcon size={32} /></div>
        {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
        <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.025em", color: p.text }} />
        <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted, maxWidth: 760 }} />
        {handle && <div style={{ display: "inline-flex", marginTop: 32 }}><HandlePill ctx={ctx} /></div>}
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Hot Take                                                                */
/* -------------------------------------------------------------------------- */

export function HotTake({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.09)} 2px, transparent 2px)`, backgroundSize: "28px 28px" }} />
      <div style={{ position: "absolute", right: -90, top: -90, width: 300, height: 300, borderRadius: "50%", border: `4px solid ${hexA(p.text, 0.18)}` }} />
      <div style={{ position: "absolute", left: -60, bottom: -60, width: 240, height: 240, background: hexA(p.accent, 0.18), transform: "rotate(18deg)" }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.bg} pillBorder={p.text} />;
  const sticker = (label: string, rotate = -4) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: p.text, color: p.bg, padding: "9px 18px", borderRadius: 6, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase", transform: `rotate(${rotate}deg)`, border: `2px solid ${p.text}`, boxShadow: `4px 4px 0 ${hexA(p.text, 0.25)}` }}>{label}</span>
  );
  const marker = <span style={{ display: "inline-block", width: 74, height: 10, background: p.accent, marginTop: 12 }} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: 26 }}>{sticker("Hot take")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 94 : 108, 58, 26, 1.38)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.01, letterSpacing: "-0.04em", color: p.text, textTransform: "uppercase" }} />
          {marker}
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.text, opacity: 0.78, maxWidth: 800 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 36 }}>
            {handle && <span style={{ background: p.accent, color: p.accentText, padding: "12px 24px", borderRadius: 8, border: `2px solid ${p.text}`, boxShadow: `5px 5px 0 ${p.text}`, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <Swipe ctx={ctx} style={{ color: p.text }} />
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
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.28)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.035em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 13 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: i % 2 === 0 ? p.bg : p.accent, color: i % 2 === 0 ? p.text : p.accentText, borderRadius: 12, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${p.text}`, boxShadow: `5px 5px 0 ${p.text}` }}>
                <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 26 : 32} * 1px * var(--slide-fs, 1))`, color: i % 2 === 0 ? p.accent : p.accentText, flexShrink: 0, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 600 }}><Highlighted text={b} hl={i % 2 === 0 ? p.accent : p.accentText} /></span>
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
          <div style={{ background: p.bg, border: `3px solid ${p.text}`, borderRadius: 20, padding: square ? "40px 36px" : "52px 46px", boxShadow: `12px 12px 0 ${p.text}`, transform: "rotate(-1deg)" }}>
            <div style={{ marginBottom: 18 }}>{sticker("Unpopular opinion", 2)}</div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 88, 50, 28, 1.32)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.035em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.text, opacity: 0.78 }} />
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
          <div style={{ position: "relative", border: `3px solid ${p.text}`, borderRadius: 20, overflow: "hidden", background: p.bg, boxShadow: `10px 10px 0 ${p.text}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 370, 480) }} />
            <div style={{ position: "absolute", left: 20, top: 20 }}>{sticker("Hot take", -4)}</div>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ marginTop: 28, marginBottom: 10, color: p.text }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.28)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.text, opacity: 0.76 }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.accent, color: p.accentText, border: `3px solid ${p.text}`, borderRadius: 20, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${p.text}`, transform: "rotate(-0.8deg)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${118} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, height: 66 }}>&ldquo;</span>{sticker("Hard truth", 3)}</div>
            <T ctx={ctx} field="headline" hl={p.accentText} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.1, letterSpacing: "-0.03em", color: p.accentText }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.text, color: p.bg, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CommentIcon size={19} color={p.bg} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accentText} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.08em", color: p.accentText }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.text, color: p.bg, border: `3px solid ${p.text}`, borderRadius: 20, padding: square ? "44px 40px" : "58px 50px", boxShadow: `12px 12px 0 ${p.accent}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>{sticker("Agree?", -3)}<span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={20} /></span></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={p.accent} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.035em", color: p.bg }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: hexA(p.bg, 0.76) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
