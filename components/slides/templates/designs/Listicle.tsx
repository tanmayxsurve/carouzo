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
  DotGrid,
  HandlePill,
  Kicker,
  LineGrid,
  Page,
  Rings,
  SparkIcon,
  Stage,
  Swipe,
  XIcon,
  displayHandle,
  imgHeight,
  pageLabel,
  show,
  type DesignProps,
} from "../designKit";

/* -------------------------------------------------------------------------- */
/* 1. Checklist Tips                                                          */
/* -------------------------------------------------------------------------- */

export function ChecklistTips({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <LineGrid color={hexA(p.text, 0.055)} />
      <div
        style={{
          position: "absolute",
          right: -160,
          bottom: -170,
          width: 460,
          height: 460,
          borderRadius: 110,
          background: hexA(p.accent, 0.1),
          transform: "rotate(-12deg)",
        }}
      />
    </>
  );

  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.08)} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 16, paddingBottom: 16 }}>
          {show(ctx, slide.kicker) && (
            <div style={{ alignSelf: "flex-start", background: p.accent, color: p.accentText, padding: "12px 26px", borderRadius: 999, marginBottom: 32 }}>
              <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${23} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.12em", textTransform: "uppercase" }} />
            </div>
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Your hook headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 104, 58, 26, 1.4)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="A short promise (optional)"
            style={{ marginTop: 30, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted, maxWidth: 760 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 42 }}>
            {handle && (
              <span style={{ background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>
                {handle}
              </span>
            )}
            <Swipe ctx={ctx} />
            <span style={{ marginLeft: "auto", width: 64, height: 64, borderRadius: 20, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <CheckIcon size={34} />
            </span>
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
          <div style={{ background: p.bg, borderRadius: 34, padding: square ? "40px 38px" : "52px 48px", border: `2px solid ${hexA(p.text, 0.1)}`, borderLeft: `12px solid ${p.accent}`, boxShadow: `0 28px 60px -36px ${hexA(p.text, 0.35)}` }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, marginBottom: 18 }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Key idea"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Explain it in a sentence or two"
              style={{ marginTop: 28, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }}
            />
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
          <div style={{ boxShadow: `18px 18px 0 ${hexA(p.accent, 0.22)}`, borderRadius: 32, marginRight: 18 }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 470), borderRadius: 32, border: `6px solid ${p.bg}` }} />
          </div>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ marginTop: 34, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))` }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Caption headline"
            style={{ marginTop: 12, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 60 : 70, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.07, letterSpacing: "-0.03em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Short caption (optional)"
            style={{ marginTop: 14, fontSize: `calc(${square ? 28 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.45, color: p.muted }}
          />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.surface, borderRadius: 34, padding: square ? "40px 38px" : "52px 48px", border: `2px solid ${hexA(p.accent, 0.25)}` }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${150} * 1px * var(--slide-fs, 1))`, lineHeight: 0.6, color: p.accent, height: 88 }}>
              &ldquo;
            </div>
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="The quote"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 32, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.03em", color: p.text }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 34 }}>
              <span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <CheckIcon size={21} />
              </span>
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${26} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const bSize = square
      ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
      : n <= 3 ? 33 : n === 4 ? 29 : n === 5 ? 25 : n === 6 ? 22 : 20;
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 20 }}>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ marginBottom: 12 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="List headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 78, 46, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 20 : 28 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 9 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: p.bg, border: `2px solid ${hexA(p.text, 0.09)}`, borderRadius: 18, padding: n > 4 ? "10px 18px" : "13px 20px", boxShadow: `0 10px 24px -22px ${hexA(p.text, 0.5)}` }}>
                <span style={{ width: n > 4 ? 32 : 38, height: n > 4 ? 32 : 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <CheckIcon size={n > 4 ? 18 : 22} />
                </span>
                <span style={{ fontSize: `calc(${bSize} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}>
                  <Highlighted text={b} hl={p.accent} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.bg, borderRadius: 34, padding: square ? "44px 40px" : "56px 50px", border: `3px solid ${p.accent}`, boxShadow: `0 28px 60px -36px ${hexA(p.accent, 0.8)}` }}>
          <span style={{ width: 68, height: 68, borderRadius: 20, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 26 }}>
            <CheckIcon size={38} />
          </span>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ marginBottom: 14 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Call to action"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 82 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Tell people what to do next (optional)"
            style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34 }}>
            {handle && <HandlePill ctx={ctx} style={{ background: p.text, color: p.bg }} />}
            <Swipe ctx={ctx} style={{ color: p.accent }} />
          </div>
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Numbered Stack                                                          */
/* -------------------------------------------------------------------------- */

export function NumberedStack({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const num = String(ctx.index + 1).padStart(2, "0");
  const decor = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `repeating-linear-gradient(0deg, ${hexA(p.text, 0.055)} 0px, ${hexA(p.text, 0.055)} 2px, transparent 2px, transparent 64px)`,
      }}
    />
  );

  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} />
      <span style={{ width: 16, height: 16, background: p.accent, display: "inline-block" }} />
    </div>
  );
  const footer = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `2px solid ${hexA(p.text, 0.15)}`, paddingTop: 18, marginTop: 24, flexShrink: 0 }}>
      <Page ctx={ctx} style={{ fontFamily: fonts.heading, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))` }} />
      <span style={{ width: 64, height: 4, background: p.accent, display: "inline-block" }} />
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 12 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20 }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ marginTop: 22 }} />
            )}
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${square ? 170 : 210} * 1px * var(--slide-fs, 1))`, lineHeight: 0.72, color: hexA(p.accent, 0.28), letterSpacing: "-0.05em", flexShrink: 0 }}>
              01
            </div>
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Your hook headline"
            style={{ marginTop: 16, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 90 : 104, 58, 26, 1.4)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.03em", color: p.text }}
          />
          <div style={{ width: 96, height: 5, background: p.accent, marginTop: 30 }} />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="A short promise (optional)"
            style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 800 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 38 }}>
            {handle && (
              <span style={{ fontFamily: fonts.heading, fontSize: `calc(${29} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.text, borderBottom: `3px solid ${p.accent}`, paddingBottom: 3 }}>
                {handle}
              </span>
            )}
            <Swipe ctx={ctx} style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))` }} />
          </div>
        </div>
        {footer}
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${square ? 130 : 160} * 1px * var(--slide-fs, 1))`, lineHeight: 0.8, color: p.accent, marginBottom: 18 }}>
            {num}
          </div>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ marginBottom: 16 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Key idea"
            style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 82 : 94, 54, 28, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Explain it in a sentence or two"
            style={{ marginTop: 32, fontSize: `calc(${square ? 31 : 35} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted, maxWidth: 840, paddingLeft: 28, borderLeft: `4px solid ${p.accent}` }}
          />
        </div>
        {footer}
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.surface, padding: 14, border: `2px solid ${hexA(p.text, 0.14)}`, borderRadius: 8, flexShrink: 0 }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 370, 460), borderRadius: 4 }} />
            <span style={{ position: "absolute", left: 28, bottom: 28, background: p.accent, color: p.accentText, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${30} * 1px * var(--slide-fs, 1))`, padding: "8px 16px", borderRadius: 6 }}>
              {num}
            </span>
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 28, alignItems: "flex-start" }}>
            <div style={{ width: 70, flexShrink: 0, paddingTop: 6 }}>
              {show(ctx, slide.kicker) && (
                <Kicker ctx={ctx} style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, lineHeight: 1.4 }} />
              )}
            </div>
            <div style={{ flex: 1 }}>
              <T
                ctx={ctx}
                field="headline"
                hl={p.accent}
                placeholder="Caption headline"
                style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 66, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }}
              />
              <T
                ctx={ctx}
                field="body"
                hl={p.accent}
                placeholder="Short caption (optional)"
                style={{ marginTop: 12, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted }}
              />
            </div>
          </div>
        </div>
        {footer}
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${150} * 1px * var(--slide-fs, 1))`, lineHeight: 0.6, color: p.accent, height: 88 }}>
            &ldquo;
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="The quote"
            style={{ fontFamily: fonts.heading, fontWeight: 700, fontStyle: "italic", fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 86, 50, 34, 1.5)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.14, letterSpacing: "-0.02em", color: p.text }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 38, borderTop: `2px solid ${hexA(p.text, 0.15)}`, paddingTop: 22 }}>
            <span style={{ width: 44, height: 3, background: p.accent, flexShrink: 0 }} />
            <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontFamily: fonts.body, fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: p.muted }} />
          </div>
        </div>
        {footer}
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const bSize = square
      ? n <= 3 ? 29 : n === 4 ? 26 : n === 5 ? 23 : 20
      : n <= 3 ? 35 : n === 4 ? 31 : n === 5 ? 27 : n === 6 ? 24 : 21;
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ marginBottom: 10 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="List headline"
            style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 70 : 80, 46, 26, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 22, padding: n > 4 ? "10px 0" : "14px 0", borderTop: `2px solid ${hexA(p.text, 0.13)}` }}>
                <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${bSize + 4} * 1px * var(--slide-fs, 1))`, color: p.accent, minWidth: 62, lineHeight: 1.1, flexShrink: 0 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: `calc(${bSize} * 1px * var(--slide-fs, 1))`, lineHeight: 1.32, fontWeight: 500, color: p.text }}>
                  <Highlighted text={b} hl={p.accent} />
                </span>
              </div>
            ))}
          </div>
        </div>
        {footer}
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
          <ArrowIcon size={34} color={p.accent} />
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 0 }} />}
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Call to action"
          style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 58, 28, 1.4)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.03em", color: p.text }}
        />
        <div style={{ width: 110, height: 4, background: p.accent, marginTop: 30 }} />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{ marginTop: 28, fontSize: `calc(${square ? 31 : 35} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted, maxWidth: 840 }}
        />
        {handle && (
          <div style={{ alignSelf: "flex-start", marginTop: 36, fontFamily: fonts.heading, fontSize: `calc(${36} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.text, borderBottom: `3px solid ${p.accent}`, paddingBottom: 4 }}>
            {handle}
          </div>
        )}
      </div>
      {footer}
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Creator Toolbox                                                         */
/* -------------------------------------------------------------------------- */

export function CreatorToolbox({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <DotGrid color={hexA(p.accent, 0.18)} size={42} dot={2.5} />
      <div style={{ position: "absolute", inset: 26, border: `2px solid ${hexA(p.accent, 0.22)}`, borderRadius: 18, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 26, top: 26, width: 44, height: 44, borderLeft: `6px solid ${p.accent}`, borderTop: `6px solid ${p.accent}`, borderRadius: "10px 0 0 0" }} />
      <div style={{ position: "absolute", right: 26, bottom: 26, width: 44, height: 44, borderRight: `6px solid ${p.accent}`, borderBottom: `6px solid ${p.accent}`, borderRadius: "0 0 10px 0" }} />
    </>
  );
  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
      <Brand ctx={ctx} size={24} />
      <span style={{ fontFamily: fonts.body, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent, letterSpacing: "0.12em" }}>
        [ {pageLabel(ctx)} ]
      </span>
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {show(ctx, slide.kicker) && (
            <div style={{ alignSelf: "flex-start", background: p.accent, color: p.accentText, padding: "10px 22px", borderRadius: 10, marginBottom: 32, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              <span style={{ opacity: 0.6, marginRight: 10 }}>&gt;_</span>
              <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ display: "inline", fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase" }} />
            </div>
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Your hook headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 106, 60, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.035em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="A short promise (optional)"
            style={{ marginTop: 30, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted, maxWidth: 820 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 42 }}>
            {handle && (
              <span style={{ background: p.accent, color: p.accentText, padding: "14px 28px", borderRadius: 12, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>
                {handle}
              </span>
            )}
            <Swipe ctx={ctx} style={{ color: p.accent }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "text") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.surface, borderRadius: 24, padding: square ? "40px 38px" : "50px 46px", border: `2px solid ${hexA(p.accent, 0.35)}`, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 34, width: 8, height: 78, background: p.accent, borderRadius: "0 6px 6px 0" }} />
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 16, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))` }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Key idea"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 78 : 90, 52, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Explain it in a sentence or two"
              style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }}
            />
            <div style={{ marginTop: 28, fontFamily: fonts.body, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, color: hexA(p.accent, 0.7), letterSpacing: "0.14em" }}>
              {"// saved to your toolbox"}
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", padding: 16, border: `2px solid ${hexA(p.accent, 0.5)}`, borderRadius: 24, background: p.surface }}>
            <span style={{ position: "absolute", left: -2, top: -2, width: 34, height: 34, borderLeft: `6px solid ${p.accent}`, borderTop: `6px solid ${p.accent}`, borderRadius: "20px 0 0 0" }} />
            <span style={{ position: "absolute", right: -2, bottom: -2, width: 34, height: 34, borderRight: `6px solid ${p.accent}`, borderBottom: `6px solid ${p.accent}`, borderRadius: "0 0 20px 0" }} />
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 480), borderRadius: 14 }} />
          </div>
          <div style={{ marginTop: 32 }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))` }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Caption headline"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 60 : 70, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Short caption (optional)"
              style={{ marginTop: 14, fontSize: `calc(${square ? 28 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.45, color: p.muted }}
            />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ background: p.surface, borderRadius: 24, padding: square ? "42px 38px" : "54px 46px", border: `2px solid ${hexA(p.accent, 0.35)}` }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${150} * 1px * var(--slide-fs, 1))`, lineHeight: 0.6, color: p.accent, height: 88 }}>
              &ldquo;
            </div>
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="The quote"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 32, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.03em", color: p.text }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }}>
              <span style={{ width: 34, height: 4, background: p.accent }} />
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontFamily: fonts.body, fontSize: `calc(${24} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: p.muted }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const bSize = square
      ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
      : n <= 3 ? 33 : n === 4 ? 29 : n === 5 ? 25 : n === 6 ? 22 : 20;
    return (
      <Stage ctx={ctx} decor={decor} pad={78}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))` }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="List headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 78, 46, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 8 : 11 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: p.surface, borderRadius: 14, padding: n > 4 ? "10px 16px" : "13px 18px", border: `2px solid ${hexA(p.text, 0.08)}` }}>
                <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${n > 4 ? 22 : 26} * 1px * var(--slide-fs, 1))`, color: p.accent, minWidth: 40, flexShrink: 0 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ fontSize: `calc(${bSize} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text, flex: 1 }}>
                  <Highlighted text={b} hl={p.accent} />
                </span>
                <ArrowIcon size={22} color={hexA(p.accent, 0.65)} />
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor} pad={78}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.surface, borderRadius: 24, padding: square ? "42px 38px" : "54px 46px", border: `2px solid ${p.accent}` }}>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 16, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))` }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Call to action"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Tell people what to do next (optional)"
            style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted }}
          />
          {handle && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 32, background: p.accent, color: p.accentText, padding: "16px 30px", borderRadius: 14, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${30} * 1px * var(--slide-fs, 1))` }}>
              {handle}
              <ArrowIcon size={28} />
            </div>
          )}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Mistake Fix                                                             */
/* -------------------------------------------------------------------------- */

export function MistakeFix({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: `repeating-linear-gradient(-45deg, ${hexA(p.accent, 0.07)} 0px, ${hexA(p.accent, 0.07)} 26px, transparent 26px, transparent 68px)` }} />
      <div style={{ position: "absolute", right: -110, top: -120, width: 330, height: 330, borderRadius: 64, background: hexA(p.accent, 0.16), transform: "rotate(18deg)" }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.text} pillBorder={p.text} muted={p.bg} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
            <span style={{ width: 58, height: 58, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <XIcon size={30} />
            </span>
            {show(ctx, slide.kicker) && (
              <T ctx={ctx} field="kicker" hl={p.accent} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${23} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", color: p.accent }} />
            )}
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Your hook headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 92 : 106, 60, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.02, letterSpacing: "-0.035em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="A short promise (optional)"
            style={{ marginTop: 30, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: p.muted, maxWidth: 820 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 42 }}>
            {handle && (
              <span style={{ background: p.text, color: p.bg, padding: "14px 28px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))` }}>
                {handle}
              </span>
            )}
            <Swipe ctx={ctx} style={{ color: p.accent }} />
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
          <div style={{ background: p.bg, borderRadius: 28, padding: square ? "40px 38px" : "52px 46px", border: `3px solid ${p.text}`, boxShadow: `14px 14px 0 ${p.accent}` }}>
            {show(ctx, slide.kicker) && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: p.accent, color: p.accentText, padding: "9px 20px", borderRadius: 999, marginBottom: 20 }}>
                <XIcon size={18} />
                <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.1em", textTransform: "uppercase" }} />
              </div>
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Key idea"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Explain it in a sentence or two"
              style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }}
            />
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
          <div style={{ position: "relative", borderRadius: 28, border: `6px solid ${p.text}`, overflow: "visible" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 470), borderRadius: 22 }} />
            <span style={{ position: "absolute", right: -14, bottom: -18, display: "inline-flex", alignItems: "center", gap: 8, background: p.accent, color: p.accentText, padding: "10px 20px", borderRadius: 999, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.08em", textTransform: "uppercase", transform: "rotate(-3deg)" }}>
              <CheckIcon size={20} /> Fixed
            </span>
          </div>
          <div style={{ marginTop: 38 }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12 }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Caption headline"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 60 : 70, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Short caption (optional)"
              style={{ marginTop: 14, fontSize: `calc(${square ? 28 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.45, color: p.muted }}
            />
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
          <div style={{ background: p.text, color: p.bg, borderRadius: 30, padding: square ? "42px 38px" : "54px 46px" }}>
            <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${150} * 1px * var(--slide-fs, 1))`, lineHeight: 0.6, color: p.accent, height: 88 }}>
              &ldquo;
            </div>
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="The quote"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 32, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.03em", color: p.bg }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 32 }}>
              <span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <XIcon size={20} />
              </span>
              <T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.08em", color: hexA(p.bg, 0.75) }} />
            </div>
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const bSize = square
      ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
      : n <= 3 ? 33 : n === 4 ? 29 : n === 5 ? 25 : n === 6 ? 22 : 20;
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          {show(ctx, slide.kicker) && (
            <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="List headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 78, 46, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text, marginBottom: n > 4 ? 18 : 26 }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 8 : 12 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: p.bg, borderRadius: 16, padding: n > 4 ? "10px 16px" : "13px 18px", border: `2px solid ${hexA(p.text, 0.12)}`, borderLeft: `10px solid ${p.accent}` }}>
                <span style={{ width: n > 4 ? 32 : 38, height: n > 4 ? 32 : 38, borderRadius: 10, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <XIcon size={n > 4 ? 17 : 20} />
                </span>
                <span style={{ fontSize: `calc(${bSize} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text, flex: 1 }}>
                  <Highlighted text={b} hl={p.accent} />
                </span>
                <ArrowIcon size={22} color={hexA(p.accent, 0.8)} />
              </div>
            ))}
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ background: p.accent, color: p.accentText, borderRadius: 30, padding: square ? "44px 40px" : "56px 48px", boxShadow: `14px 14px 0 ${p.text}` }}>
          {show(ctx, slide.kicker) && (
            <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85, marginBottom: 16 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="Call to action"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.03em", color: p.accentText }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Tell people what to do next (optional)"
            style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: hexA(p.accentText, 0.9) }}
          />
          {handle && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 32, background: p.text, color: p.bg, padding: "16px 30px", borderRadius: 999, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${30} * 1px * var(--slide-fs, 1))` }}>
              {handle}
              <ArrowIcon size={26} />
            </div>
          )}
        </div>
      </div>
    </Stage>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Quick Tips                                                              */
/* -------------------------------------------------------------------------- */

export function QuickTips({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <Rings palette={p} />
      <div style={{ position: "absolute", right: 70, top: 180, opacity: 0.9 }}>
        <SparkIcon size={54} color={hexA(p.accent, 0.55)} />
      </div>
      <div style={{ position: "absolute", left: 50, bottom: 180, opacity: 0.6 }}>
        <SparkIcon size={30} color={hexA(p.accent, 0.45)} />
      </div>
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.08)} />;

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ marginBottom: 20 }}>
            <SparkIcon size={44} color={p.accent} />
          </div>
          {show(ctx, slide.kicker) && (
            <T ctx={ctx} field="kicker" hl={p.accent} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${23} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.18em", textTransform: "uppercase", color: p.accent, marginBottom: 22 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Your hook headline"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 86 : 98, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.text }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="A short promise (optional)"
            style={{ marginTop: 28, fontSize: `calc(${square ? 30 : 34} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 780 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 40 }}>
            {handle && (
              <span style={{ background: p.accent, color: p.accentText, padding: "14px 30px", borderRadius: 999, fontWeight: 800, fontSize: `calc(${28} * 1px * var(--slide-fs, 1))` }}>
                {handle}
              </span>
            )}
            <Swipe ctx={ctx} />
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
          <div style={{ background: p.surface, borderRadius: 38, padding: square ? "44px 40px" : "56px 50px", border: `3px solid ${p.accent}`, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <SparkIcon size={34} color={p.accent} />
            </div>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 14 }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Key idea"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 76 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Explain it in a sentence or two"
              style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted }}
            />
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
          <div style={{ borderRadius: 40, border: `8px solid ${p.accent}`, padding: 0, overflow: "hidden" }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 380, 470), borderRadius: 32 }} />
          </div>
          <div style={{ textAlign: "center", marginTop: 30 }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12 }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Caption headline"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 60 : 70, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Short caption (optional)"
              style={{ marginTop: 14, fontSize: `calc(${square ? 28 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.45, color: p.muted }}
            />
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
          <div style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${190} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 104 }}>
            &ldquo;
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="The quote"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 72 : 84, 48, 32, 1.45)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.12, letterSpacing: "-0.025em", color: p.text }}
          />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, marginTop: 38, background: p.accent, color: p.accentText, padding: "12px 28px", borderRadius: 999 }}>
            <SparkIcon size={18} color={p.accentText} />
            <T ctx={ctx} field="quoteAuthor" hl={p.accentText} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em" }} />
          </div>
        </div>
      </Stage>
    );
  }

  if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const n = bullets.length;
    const bSize = square
      ? n <= 3 ? 28 : n === 4 ? 25 : n === 5 ? 22 : 19
      : n <= 3 ? 33 : n === 4 ? 29 : n === 5 ? 25 : n === 6 ? 22 : 20;
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 18 }}>
          <div style={{ textAlign: "center", marginBottom: n > 4 ? 18 : 26 }}>
            {show(ctx, slide.kicker) && (
              <Kicker ctx={ctx} style={{ color: p.accent, marginBottom: 12 }} />
            )}
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="List headline"
              style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 76, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: n > 4 ? 10 : 14 }}>
            {bullets.map((b, i) => {
              const full = i === 0;
              const alt = i % 2 === 0;
              return (
                <div
                  key={i}
                  style={{
                    gridColumn: full ? "1 / -1" : undefined,
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    background: alt ? p.accent : p.surface,
                    color: alt ? p.accentText : p.text,
                    borderRadius: 22,
                    padding: full ? (n > 4 ? "14px 20px" : "18px 24px") : n > 4 ? "14px 16px" : "18px 18px",
                    minHeight: full ? undefined : square ? 86 : 104,
                  }}
                >
                  <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${full ? bSize + 8 : bSize + 2} * 1px * var(--slide-fs, 1))`, color: alt ? p.accentText : p.accent, flexShrink: 0 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: `calc(${full ? bSize + 1 : bSize} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 600 }}>
                    <Highlighted text={b} hl={alt ? p.accentText : p.accent} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
        <div style={{ background: p.accent, color: p.accentText, borderRadius: 38, padding: square ? "46px 40px" : "58px 50px", width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
            <SparkIcon size={36} color={p.accentText} />
          </div>
          {show(ctx, slide.kicker) && (
            <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" style={{ fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.16em", textTransform: "uppercase", opacity: 0.82, marginBottom: 16 }} />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="Call to action"
            style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 80 : 94, 54, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.05, letterSpacing: "-0.03em", color: p.accentText }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Tell people what to do next (optional)"
            style={{ marginTop: 22, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.46, color: hexA(p.accentText, 0.88) }}
          />
          {handle && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 32, background: p.text, color: p.bg, padding: "16px 34px", borderRadius: 999, fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${30} * 1px * var(--slide-fs, 1))` }}>
              {handle}
              <ArrowIcon size={26} />
            </div>
          )}
        </div>
      </div>
    </Stage>
  );
}
