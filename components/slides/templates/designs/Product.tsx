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
  BoltIcon,
  Brand,
  BrandRow,
  CheckIcon,
  HandlePill,
  Kicker,
  SparkIcon,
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
/* 1. Launch Day                                                              */
/* -------------------------------------------------------------------------- */

export function LaunchDay({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", right: -160, top: -180, width: 620, height: 620, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${hexA(p.accent, 0.55)}, ${hexA(p.accent, 0.08)} 55%, transparent 72%)`, filter: "blur(8px)" }} />
      <div style={{ position: "absolute", left: -180, bottom: -220, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.text, 0.18)}, transparent 68%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.1)} 1.5px, transparent 1.5px)`, backgroundSize: "42px 42px", opacity: 0.45 }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.surface, 0.7)} pillBorder={hexA(p.accent, 0.4)} />;
  const badge = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: `linear-gradient(120deg, ${p.accent}, ${hexA(p.accent, 0.65)})`, color: p.accentText, padding: "10px 22px", borderRadius: 999, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", boxShadow: `0 10px 30px -14px ${hexA(p.accent, 0.9)}` }}><BoltIcon size={18} color={p.accentText} />{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: 26 }}>{badge("New drop")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 96 : 112, 60, 26, 1.38)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.01, letterSpacing: "-0.04em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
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
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: hexA(p.surface, 0.78), borderRadius: 18, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${hexA(p.accent, 0.24)}`, boxShadow: `0 12px 30px -26px ${hexA(p.accent, 0.9)}` }}>
                <span style={{ width: n > 4 ? 32 : 38, height: n > 4 ? 32 : 38, borderRadius: 12, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><SparkIcon size={n > 4 ? 17 : 20} color={p.accentText} /></span>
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: `linear-gradient(145deg, ${hexA(p.surface, 0.92)}, ${hexA(p.surface, 0.62)})`, borderRadius: 34, padding: square ? "42px 40px" : "56px 50px", border: `2px solid ${hexA(p.accent, 0.4)}`, boxShadow: `0 34px 80px -48px ${hexA(p.accent, 0.85)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>{badge("Feature 01")}<span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${60} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.35) }}>{String(ctx.index + 1).padStart(2, "0")}</span></div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 90, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }} />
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
          <div style={{ position: "relative", padding: 12, borderRadius: 34, background: `linear-gradient(135deg, ${hexA(p.accent, 0.55)}, ${hexA(p.text, 0.14)})`, boxShadow: `0 30px 70px -34px ${hexA(p.accent, 0.8)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 370, 480), borderRadius: 24 }} />
            <div style={{ position: "absolute", left: 28, top: 28 }}>{badge("Live")}</div>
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
          <div style={{ background: `linear-gradient(145deg, ${hexA(p.accent, 0.24)}, ${hexA(p.surface, 0.8)})`, borderRadius: 34, padding: square ? "42px 40px" : "56px 50px", border: `2px solid ${hexA(p.accent, 0.5)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${120} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 68 }}>&ldquo;</span>{badge("Manifesto")}</div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><StarIcon size={19} color={p.accentText} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: `linear-gradient(140deg, ${p.accent}, ${hexA(p.accent, 0.68)})`, color: p.accentText, borderRadius: 34, padding: square ? "44px 40px" : "58px 50px", boxShadow: `0 34px 80px -38px ${hexA(p.accent, 0.95)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}><BoltIcon size={24} color={p.accentText} /><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase" }}>Try it today</span></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accentText, opacity: 0.85, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accentText} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.accentText }} />
          <T ctx={ctx} field="body" hl={p.accentText} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: hexA(p.accentText, 0.88) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.text, color: p.bg, padding: "15px 30px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${29} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Feature Focus                                                           */
/* -------------------------------------------------------------------------- */

export function FeatureFocus({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${hexA(p.accent, 0.08)}, transparent 45%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 16, background: `linear-gradient(90deg, ${p.accent}, ${hexA(p.accent, 0.35)})` }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: p.surface, border: `2px solid ${hexA(p.text, 0.1)}`, borderRadius: 10, padding: "7px 14px", fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted }}><span style={{ width: 8, height: 8, borderRadius: 99, background: "#2BB673" }} />Live preview</span>
    </div>
  );
  const windowChrome = (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 18px", borderBottom: `2px solid ${hexA(p.text, 0.08)}`, background: hexA(p.surface, 0.75) }}>
      <span style={{ width: 12, height: 12, borderRadius: 99, background: "#F26D5B" }} />
      <span style={{ width: 12, height: 12, borderRadius: 99, background: "#F5BE4F" }} />
      <span style={{ width: 12, height: 12, borderRadius: 99, background: "#4CC38A" }} />
      <span style={{ marginLeft: 12, height: 24, flex: 1, maxWidth: 330, borderRadius: 8, background: hexA(p.text, 0.06), display: "flex", alignItems: "center", paddingLeft: 12, fontSize: `calc(${16} * 1px * var(--slide-fs, 1))`, color: p.muted }}>app.carouzo.site</span>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.bg, borderRadius: 26, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden", boxShadow: `0 30px 70px -44px ${hexA(p.text, 0.6)}`, marginBottom: 28 }}>
            {windowChrome}
            <div style={{ padding: square ? "26px 28px" : "32px 32px" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>{["Overview", "Slides", "Brand"].map((t, i) => <span key={t} style={{ padding: "7px 14px", borderRadius: 8, fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 700, background: i === 1 ? hexA(p.accent, 0.16) : hexA(p.text, 0.05), color: i === 1 ? p.accent : p.muted }}>{t}</span>)}</div>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 64 : 74, 44, 26, 1.28)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 16, fontSize: `calc(${square ? 25 : 28} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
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
                <div key={i} style={{ gridColumn: full ? "1 / -1" : undefined, background: p.bg, borderRadius: 20, padding: n > 4 ? "14px 18px" : "18px 20px", border: `2px solid ${hexA(p.text, 0.1)}`, boxShadow: `0 16px 34px -30px ${hexA(p.text, 0.55)}`, display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ width: n > 4 ? 34 : 40, height: n > 4 ? 34 : 40, borderRadius: 12, background: hexA(p.accent, 0.14), color: p.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CheckIcon size={n > 4 ? 18 : 22} color={p.accent} /></span>
                  <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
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
          <div style={{ background: p.bg, borderRadius: 26, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden", boxShadow: `0 30px 70px -44px ${hexA(p.text, 0.6)}` }}>
            {windowChrome}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 230px", gap: 24, padding: square ? "28px 28px" : "36px 34px" }}>
              <div>
                {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
                <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 64 : 76, 46, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
                <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 20, fontSize: `calc(${square ? 26 : 29} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
              </div>
              <div style={{ background: hexA(p.accent, 0.09), borderRadius: 18, padding: "18px 18px", border: `2px solid ${hexA(p.accent, 0.22)}`, alignSelf: "center" }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}><SparkIcon size={22} color={p.accentText} /></div>
                <div style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: p.accent, marginBottom: 6 }}>Benefit</div>
                <div style={{ fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.text, lineHeight: 1.35 }}>Less busywork, more published posts.</div>
              </div>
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
          <div style={{ background: p.bg, borderRadius: 24, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden", boxShadow: `0 26px 60px -42px ${hexA(p.text, 0.6)}` }}>
            {windowChrome}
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
          <div style={{ background: p.bg, borderRadius: 26, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden", boxShadow: `0 26px 60px -42px ${hexA(p.text, 0.6)}` }}>
            {windowChrome}
            <div style={{ padding: square ? "36px 34px" : "46px 42px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}><span style={{ width: 44, height: 44, borderRadius: 14, background: hexA(p.accent, 0.15), color: p.accent, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><StarIcon size={22} color={p.accent} /></span><span style={{ fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>User note</span></div>
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 64 : 78, 44, 34, 1.42)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.14, letterSpacing: "-0.025em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.muted }} /></div>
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
        <div style={{ background: p.bg, borderRadius: 28, border: `2px solid ${hexA(p.text, 0.12)}`, overflow: "hidden", boxShadow: `0 30px 70px -44px ${hexA(p.text, 0.6)}` }}>
          {windowChrome}
          <div style={{ padding: square ? "36px 34px" : "46px 42px", textAlign: "center" }}>
            <div style={{ width: 62, height: 62, borderRadius: 20, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}><ArrowIcon size={32} /></div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 86, 50, 26, 1.32)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 20, fontSize: `calc(${square ? 27 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }} />
            {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 28, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 14, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
          </div>
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Offer Board                                                             */
/* -------------------------------------------------------------------------- */

export function OfferBoard({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(-45deg, ${hexA(p.text, 0.045)} 0px, ${hexA(p.text, 0.045)} 22px, transparent 22px, transparent 56px)` }} />
      <div style={{ position: "absolute", right: -120, top: -120, width: 330, height: 330, borderRadius: "50%", background: hexA(p.bg, 0.3), border: `3px dashed ${hexA(p.text, 0.25)}` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.bg} pillBorder={p.text} />;
  const notch = (side: "left" | "right") => <span style={{ position: "absolute", [side]: -20, top: "50%", transform: "translateY(-50%)", width: 40, height: 40, borderRadius: "50%", background: p.bg, border: `3px solid ${p.text}` }} />;
  const tag = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: p.text, color: p.bg, padding: "8px 16px", borderRadius: 8, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.12em", textTransform: "uppercase" }}>{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.bg, border: `3px solid ${p.text}`, borderRadius: 24, padding: square ? "40px 36px" : "52px 46px", boxShadow: `12px 12px 0 ${p.text}` }}>
            {notch("left")}{notch("right")}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>{tag("Limited offer")}<span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${54} * 1px * var(--slide-fs, 1))`, color: p.accent, lineHeight: 1 }}>%</span></div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.text, opacity: 0.78 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }}>
              {handle && <span style={{ background: p.text, color: p.bg, padding: "12px 24px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${26} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
              <Swipe ctx={ctx} style={{ color: p.text }} />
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
            {bullets.map((b, i) => (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, background: p.bg, borderRadius: 16, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${p.text}`, boxShadow: `6px 6px 0 ${hexA(p.text, 0.18)}` }}>
                <span style={{ width: n > 4 ? 32 : 38, height: n > 4 ? 32 : 38, borderRadius: 10, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CheckIcon size={n > 4 ? 17 : 21} /></span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 22 : 26} * 1px * var(--slide-fs, 1))`, color: hexA(p.text, 0.25) }}>{String(i + 1).padStart(2, "0")}</span>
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
          <div style={{ position: "relative", background: p.bg, border: `3px dashed ${p.text}`, borderRadius: 26, padding: square ? "40px 36px" : "52px 46px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>{tag("Why it works")}<span style={{ width: 42, height: 42, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><SparkIcon size={20} color={p.accentText} /></span></div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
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
          <div style={{ position: "relative", border: `3px solid ${p.text}`, borderRadius: 26, overflow: "hidden", background: p.bg, boxShadow: `10px 10px 0 ${hexA(p.text, 0.18)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 490) }} />
            <span style={{ position: "absolute", left: 20, top: 20, background: p.accent, color: p.accentText, padding: "9px 18px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", transform: "rotate(-2deg)", border: `2px solid ${p.text}` }}>SEE IT</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginTop: 28, marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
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
          <div style={{ position: "relative", background: p.text, color: p.bg, borderRadius: 26, padding: square ? "42px 38px" : "54px 46px", boxShadow: `10px 10px 0 ${hexA(p.accent, 0.8)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span><span style={{ border: `2px solid ${p.accent}`, color: p.accent, padding: "7px 14px", borderRadius: 8, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>Fine print</span></div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.bg }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: 10, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: hexA(p.bg, 0.72) }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ position: "relative", background: p.bg, border: `3px solid ${p.text}`, borderRadius: 26, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${p.text}` }}>
          {notch("left")}{notch("right")}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>{tag("Claim offer")}<span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={20} /></span></div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.text, opacity: 0.78 }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 999, border: `2px solid ${p.text}`, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}
