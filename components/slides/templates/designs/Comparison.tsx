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
  CheckIcon,
  Kicker,
  Stage,
  Swipe,
  XIcon,
  displayHandle,
  imgHeight,
  show,
  type DesignProps,
} from "../designKit";

function listSizes(square: boolean, n: number) {
  return square
    ? n <= 3 ? 27 : n === 4 ? 24 : n === 5 ? 21 : 18
    : n <= 3 ? 32 : n === 4 ? 28 : n === 5 ? 24 : n === 6 ? 21 : 19;
}

function splitCompare(text: string): [string, string] | null {
  const parts = text.split(/\s*(?:→|->|=>)\s*/);
  if (parts.length < 2) return null;
  return [parts[0], parts.slice(1).join(" → ")];
}

function cleanLabel(s: string, prefix: RegExp): string {
  return s.replace(prefix, "").replace(/^[\s:–—-]+/, "").trim();
}

/* -------------------------------------------------------------------------- */
/* 1. Myth vs Fact                                                            */
/* -------------------------------------------------------------------------- */

export function MythFact({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const bad = "#C63D2F";
  const good = "#1E7A4C";
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${hexA(p.text, 0.07)} 1.5px, transparent 1.5px)`, backgroundSize: "32px 32px" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: "44%", height: 12, background: bad, opacity: 0.85 }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: "44%", height: 12, background: good, opacity: 0.85 }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.12)} />;
  const stamp = (label: string, color: string, rotate = -2) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, border: `3px solid ${color}`, color, padding: "7px 15px", borderRadius: 8, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.12em", textTransform: "uppercase", transform: `rotate(${rotate}deg)` }}>{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            {stamp("Myth", bad, -3)}
            <span style={{ width: 46, height: 3, background: p.text, opacity: 0.3 }} />
            {stamp("Fact", good, 2)}
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "13px 26px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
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
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => {
              const pair = splitCompare(b);
              const myth = pair ? cleanLabel(pair[0], /^myth\s*/i) : b;
              const fact = pair ? cleanLabel(pair[1], /^fact\s*/i) : "";
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: fact ? "1fr auto 1fr" : "1fr", gap: 12, alignItems: "stretch" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, background: hexA(bad, 0.1), border: `2px solid ${hexA(bad, 0.4)}`, borderRadius: 16, padding: n > 4 ? "10px 16px" : "14px 18px" }}>
                    <span style={{ width: n > 4 ? 30 : 36, height: n > 4 ? 30 : 36, borderRadius: "50%", background: bad, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><XIcon size={n > 4 ? 16 : 19} /></span>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text, textDecoration: fact ? "line-through" : undefined, textDecorationColor: hexA(bad, 0.55) }}><Highlighted text={myth} hl={bad} /></span>
                  </div>
                  {fact && (
                    <>
                      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={n > 4 ? 22 : 26} color={p.accent} /></span>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, background: hexA(good, 0.11), border: `2px solid ${hexA(good, 0.42)}`, borderRadius: 16, padding: n > 4 ? "10px 16px" : "14px 18px" }}>
                        <span style={{ width: n > 4 ? 30 : 36, height: n > 4 ? 30 : 36, borderRadius: "50%", background: good, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CheckIcon size={n > 4 ? 16 : 19} /></span>
                        <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 600, color: p.text }}><Highlighted text={fact} hl={good} /></span>
                      </div>
                    </>
                  )}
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
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <span style={{ width: 36, height: 36, borderRadius: "50%", background: bad, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><XIcon size={19} /></span>
            {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={bad} placeholder="Myth label" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: bad }} />}
          </div>
          <T ctx={ctx} field="headline" hl={bad} placeholder="The myth" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 84, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.03em", color: p.text, textDecoration: "line-through", textDecorationColor: hexA(bad, 0.55), textDecorationThickness: 4 }} />
          <div style={{ marginTop: 32, background: hexA(good, 0.1), border: `2px solid ${hexA(good, 0.4)}`, borderLeft: `10px solid ${good}`, borderRadius: 20, padding: square ? "28px 28px" : "34px 32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}><CheckIcon size={26} color={good} /><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: good }}>The fact</span></div>
            <T ctx={ctx} field="body" hl={good} placeholder="Correct it here" style={{ fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.text }} />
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
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 490), borderRadius: 26, border: `3px solid ${hexA(p.text, 0.14)}` }} />
            <div style={{ position: "absolute", left: 0, top: 0, display: "flex" }}>
              <span style={{ background: bad, color: "#fff", padding: "12px 22px", borderBottomRightRadius: 16, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em" }}>MYTH</span>
            </div>
            <div style={{ position: "absolute", right: 0, bottom: 0, display: "flex" }}>
              <span style={{ background: good, color: "#fff", padding: "12px 22px", borderTopLeftRadius: 16, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em" }}>FACT</span>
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
          <div style={{ background: p.bg, border: `3px solid ${p.text}`, borderRadius: 24, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${hexA(good, 0.45)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span>{stamp("Truth", good, 2)}</div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}>
              <span style={{ width: 38, height: 38, borderRadius: "50%", background: good, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span>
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
        <div style={{ background: bad, color: "#fff", borderRadius: 26, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${p.text}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}><span style={{ width: 46, height: 46, borderRadius: "50%", background: "#fff", color: bad, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><XIcon size={24} color={bad} /></span><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85 }}>Myth busted</span></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl="#fff" placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: "#fff", opacity: 0.85, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl="#fff" placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#fff" }} />
          <T ctx={ctx} field="body" hl="#fff" placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: "rgba(255,255,255,0.88)" }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 10, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Versus                                                                  */
/* -------------------------------------------------------------------------- */

export function Versus({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "50%", background: hexA(p.accent, 0.08), clipPath: "polygon(0 0, 100% 0, 78% 100%, 0 100%)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(-45deg, ${hexA(p.text, 0.035)} 0px, ${hexA(p.text, 0.035)} 2px, transparent 2px, transparent 38px)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.15)} />;
  const vsBadge = (size = 96) => (
    <span style={{ width: size, height: size, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${size * 0.38} * 1px * var(--slide-fs, 1))`, letterSpacing: "-0.04em", border: `5px solid ${p.bg}`, boxShadow: `0 0 0 2px ${hexA(p.accent, 0.6)}`, flexShrink: 0 }}>VS</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 28 }}>
            <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase", color: p.accent }}>THIS</span>
            {vsBadge(68)}
            <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase", color: p.text }}>THAT</span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 108, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.035em", color: p.text }} />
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
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16 }}>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 13 }}>
            {bullets.map((b, i) => {
              const pair = splitCompare(b);
              const left = pair ? cleanLabel(pair[0], /^(myth|before|old)\s*/i) : b;
              const right = pair ? cleanLabel(pair[1], /^(fact|after|new)\s*/i) : "";
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "stretch" }}>
                  <div style={{ background: p.surface, borderRadius: 14, padding: n > 4 ? "11px 16px" : "15px 18px", border: `2px solid ${hexA(p.text, 0.1)}`, display: "flex", alignItems: "center" }}>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.28, fontWeight: 500, color: p.muted }}><Highlighted text={left} hl={p.muted} /></span>
                  </div>
                  <span style={{ width: 34, height: 34, borderRadius: "50%", background: p.accent, color: p.accentText, alignSelf: "center", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: `calc(${13} * 1px * var(--slide-fs, 1))`, fontWeight: 800 }}>VS</span>
                  <div style={{ background: hexA(p.accent, 0.14), borderRadius: 14, padding: n > 4 ? "11px 16px" : "15px 18px", border: `2px solid ${hexA(p.accent, 0.45)}`, display: "flex", alignItems: "center" }}>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.28, fontWeight: 600, color: p.text }}><Highlighted text={right || "Your call"} hl={p.accent} /></span>
                  </div>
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
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: p.surface, borderRadius: 24, padding: square ? "30px 30px" : "38px 36px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="The bold claim" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            </div>
            <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 2 }}>{vsBadge(78)}</div>
            <div style={{ background: hexA(p.accent, 0.16), borderRadius: 24, padding: square ? "30px 30px" : "38px 36px", border: `2px solid ${hexA(p.accent, 0.5)}`, marginLeft: 46 }}>
              <T ctx={ctx} field="body" hl={p.accent} placeholder="The reality check" style={{ fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.text }} />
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
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14 }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 360, 460), borderRadius: 22, flex: 1 }} />
            <div style={{ width: 28, alignSelf: "stretch", background: hexA(p.accent, 0.55), borderRadius: 99 }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>{vsBadge(84)}</div>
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
          <div style={{ position: "relative", background: p.surface, borderRadius: 28, padding: square ? "42px 40px" : "54px 48px", border: `2px solid ${hexA(p.accent, 0.45)}`, overflow: "hidden" }}>
            <span style={{ position: "absolute", right: -14, bottom: -54, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${240} * 1px * var(--slide-fs, 1))`, lineHeight: 1, color: hexA(p.accent, 0.13) }}>VS</span>
            <div style={{ position: "relative" }}>
              <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${118} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 68 }}>&ldquo;</div>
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
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>{vsBadge(60)}<span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85 }}>Pick a side</span></div>
          {show(ctx, slide.kicker) && <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accentText, opacity: 0.85, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accentText} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.accentText }} />
          <T ctx={ctx} field="body" hl={p.accentText} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: hexA(p.accentText, 0.88) }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} /></div>}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Before / After                                                          */
/* -------------------------------------------------------------------------- */

export function BeforeAfter({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const beforeBg = hexA(p.text, 0.12);
  const decor = (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: "50%", height: "100%", background: hexA(p.text, 0.07) }} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, background: hexA(p.text, 0.12), transform: "rotate(8deg)", transformOrigin: "top" }} />
      <div style={{ position: "absolute", right: -120, bottom: -140, width: 380, height: 380, borderRadius: "50%", border: `3px solid ${hexA(p.text, 0.12)}` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.bg, 0.8)} pillBorder={hexA(p.text, 0.16)} />;
  const pill = (label: string, dark = false) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: dark ? p.text : hexA(p.bg, 0.78), color: dark ? p.bg : p.text, padding: "8px 16px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", border: `2px solid ${dark ? p.text : hexA(p.text, 0.18)}` }}>{label}</span>
  );
  const arrow = (size = 34) => <span style={{ width: size + 20, height: size + 20, borderRadius: "50%", background: p.text, color: p.bg, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ArrowIcon size={size} color={p.bg} /></span>;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
            <span style={{ flex: 1, background: beforeBg, borderRadius: 18, padding: "16px 18px", display: "flex", alignItems: "center", gap: 10, border: `2px solid ${hexA(p.text, 0.14)}` }}><span style={{ width: 10, height: 10, borderRadius: 99, background: p.muted }} /><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: p.muted }}>Before</span></span>
            {arrow(22)}
            <span style={{ flex: 1, background: p.bg, borderRadius: 18, padding: "16px 18px", display: "flex", alignItems: "center", gap: 10, border: `2px solid ${p.text}` }}><span style={{ width: 10, height: 10, borderRadius: 99, background: p.accent }} /><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: p.text }}>After</span></span>
          </div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.text} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.text} placeholder="A short promise (optional)" style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.text, opacity: 0.78, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && <span style={{ background: p.text, color: p.bg, padding: "13px 26px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>{handle}</span>}
            <Swipe ctx={ctx} style={{ color: p.text, opacity: 0.75 }} />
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
          <T ctx={ctx} field="headline" hl={p.text} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => {
              const pair = splitCompare(b);
              const before = pair ? cleanLabel(pair[0], /^before\s*/i) : b;
              const after = pair ? cleanLabel(pair[1], /^after\s*/i) : "";
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 12, alignItems: "stretch" }}>
                  <div style={{ background: beforeBg, borderRadius: 16, padding: n > 4 ? "10px 16px" : "14px 18px", border: `2px solid ${hexA(p.text, 0.14)}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: `calc(${15} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.08em", color: p.muted, writingMode: "vertical-rl", transform: "rotate(180deg)", flexShrink: 0 }}>BEFORE</span>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.muted }}><Highlighted text={before} hl={p.muted} /></span>
                  </div>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ArrowIcon size={n > 4 ? 22 : 26} color={p.text} /></span>
                  <div style={{ background: p.bg, borderRadius: 16, padding: n > 4 ? "10px 16px" : "14px 18px", border: `2px solid ${p.text}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: `calc(${15} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.08em", color: p.accent, writingMode: "vertical-rl", transform: "rotate(180deg)", flexShrink: 0 }}>AFTER</span>
                    <span style={{ fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 600, color: p.text }}><Highlighted text={after || "The upgrade"} hl={p.accent} /></span>
                  </div>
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
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>{pill("Before", false)}{arrow(20)}{pill("After", true)}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 12 }} />}
          <div style={{ background: p.bg, borderRadius: 28, padding: square ? "38px 36px" : "48px 44px", border: `3px solid ${p.text}`, boxShadow: `12px 12px 0 ${hexA(p.text, 0.18)}` }}>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The after state" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 86, 48, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
            <div style={{ width: 80, height: 4, background: p.accent, marginTop: 24 }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain the shift" style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.text, opacity: 0.82 }} />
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
          <div style={{ position: "relative", borderRadius: 28, overflow: "hidden", border: `3px solid ${p.text}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 390, 500) }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.25) 100%)` }} />
            <div style={{ position: "absolute", left: 18, top: 18, background: "rgba(0,0,0,0.6)", color: "#fff", padding: "8px 16px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em" }}>BEFORE</div>
            <div style={{ position: "absolute", right: 18, top: 18, background: "#fff", color: "#111", padding: "8px 16px", borderRadius: 999, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em" }}>AFTER</div>
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, background: "#fff", transform: "translateX(-50%)" }} />
            <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 62, height: 62, borderRadius: "50%", background: "#fff", color: "#111", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}><ArrowIcon size={28} color="#111" /></div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 28, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.text, opacity: 0.78 }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.bg, border: `3px solid ${p.text}`, borderRadius: 28, padding: square ? "42px 38px" : "54px 46px", boxShadow: `12px 12px 0 ${hexA(p.text, 0.2)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span>{pill("After", true)}</div>
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.13, letterSpacing: "-0.025em", color: p.text }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 32 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.text, color: p.bg, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} color={p.bg} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: p.text, opacity: 0.72 }} /></div>
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.bg, color: p.text, borderRadius: 28, padding: square ? "44px 40px" : "58px 50px", border: `3px solid ${p.text}`, boxShadow: `12px 12px 0 ${hexA(p.text, 0.2)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>{pill("After", true)}{arrow(20)}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} hl={p.text} style={{ color: p.text, marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 92, 52, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.text, opacity: 0.8 }} />
          {handle && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 30, background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>{handle}<ArrowIcon size={26} color={p.bg} /></div>}
        </div>
      </div>
    </Stage>
  );
}
