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
  BrandRow,
  CheckIcon,
  CommentIcon,
  GiftIcon,
  Kicker,
  MailIcon,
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
/* 1. Lead Magnet                                                             */
/* -------------------------------------------------------------------------- */

export function LeadMagnet({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", right: -140, top: -140, width: 460, height: 460, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(p.accent, 0.2)}, transparent 68%)` }} />
      <div style={{ position: "absolute", left: -120, bottom: -140, width: 360, height: 360, borderRadius: 70, border: `3px solid ${hexA(p.text, 0.12)}`, transform: "rotate(18deg)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${hexA(p.text, 0.035)} 0px, ${hexA(p.text, 0.035)} 2px, transparent 2px, transparent 46px)` }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={hexA(p.surface, 0.8)} pillBorder={hexA(p.text, 0.12)} />;
  const ribbon = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9, background: p.accent, color: p.accentText, padding: "10px 22px", borderRadius: 10, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.14em", textTransform: "uppercase", boxShadow: `0 10px 24px -16px ${hexA(p.accent, 0.9)}` }}><GiftIcon size={20} color={p.accentText} />{label}</span>
  );
  const commentBox = (label: string, dark = false) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: dark ? p.text : hexA(p.surface, 0.85), color: dark ? p.bg : p.text, border: `2px solid ${dark ? p.text : hexA(p.text, 0.14)}`, padding: "12px 20px", borderRadius: 18, borderBottomLeftRadius: 4, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, fontWeight: 700 }}><CommentIcon size={20} color={dark ? p.bg : p.accent} />{label}</span>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ marginBottom: 24 }}>{ribbon("Free guide")}</div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14 }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.03, letterSpacing: "-0.035em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 26, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.48, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 36, flexWrap: "wrap" }}>
            {commentBox(handle ? `Comment & follow ${handle}` : "Comment to get it", true)}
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
          <div style={{ background: p.surface, borderRadius: 26, padding: n > 4 ? "16px 18px" : "22px 24px", border: `2px solid ${hexA(p.text, 0.1)}`, boxShadow: `0 26px 60px -44px ${hexA(p.text, 0.55)}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, marginBottom: 8, borderBottom: `2px solid ${hexA(p.text, 0.1)}` }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}><BookIcon size={19} color={p.accent} />Inside the guide</span>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.muted }}>{n} pages</span>
            </div>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: n > 4 ? "10px 0" : "13px 0", borderBottom: i < n - 1 ? `1px solid ${hexA(p.text, 0.09)}` : undefined }}>
                <span style={{ width: n > 4 ? 32 : 38, height: n > 4 ? 32 : 38, borderRadius: 12, background: hexA(p.accent, 0.16), color: p.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CheckIcon size={n > 4 ? 17 : 21} color={p.accent} /></span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, color: hexA(p.text, 0.25) }}>{String(i + 1).padStart(2, "0")}</span>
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
          <div style={{ background: p.surface, borderRadius: 28, padding: square ? "38px 36px" : "48px 44px", border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>{ribbon("Why it works")}<span style={{ width: 48, height: 48, borderRadius: 16, background: hexA(p.accent, 0.16), display: "inline-flex", alignItems: "center", justifyContent: "center" }}><SparkIcon size={24} color={p.accent} /></span></div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12 }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Key idea" style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.03em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 24, fontSize: `calc(${square ? 28 : 32} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
            <div style={{ marginTop: 26 }}>{commentBox("Save this for later")}</div>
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
          <div style={{ position: "relative", background: p.surface, borderRadius: 28, padding: 14, border: `2px solid ${hexA(p.text, 0.1)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 360, 470), borderRadius: 18 }} />
            <div style={{ position: "absolute", left: 26, top: 26 }}>{ribbon("Preview")}</div>
            <div style={{ position: "absolute", right: 26, bottom: 26, background: p.bg, borderRadius: 16, padding: "12px 18px", border: `2px solid ${hexA(p.accent, 0.45)}` }}>
              <div style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 800, color: p.accent }}>10 min build</div>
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
          <div style={{ background: p.surface, borderRadius: 28, padding: square ? "40px 38px" : "52px 46px", border: `2px solid ${hexA(p.accent, 0.35)}`, position: "relative" }}>
            <span style={{ position: "absolute", left: 34, bottom: -18, width: 42, height: 42, background: p.surface, borderRight: `2px solid ${hexA(p.accent, 0.35)}`, borderBottom: `2px solid ${hexA(p.accent, 0.35)}`, transform: "rotate(45deg)", borderBottomRightRadius: 6 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}><span style={{ fontFamily: fonts.heading, fontWeight: 800, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span><span style={{ display: "inline-flex", alignItems: "center", gap: 8, background: hexA(p.accent, 0.15), color: p.accent, padding: "8px 16px", borderRadius: 999, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}><CommentIcon size={17} color={p.accent} />Reader note</span></div>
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
        <div style={{ background: p.accent, color: p.accentText, borderRadius: 30, padding: square ? "44px 40px" : "58px 50px", boxShadow: `0 30px 70px -40px ${hexA(p.accent, 0.9)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}><span style={{ width: 52, height: 52, borderRadius: 18, background: hexA(p.accentText, 0.18), display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CommentIcon size={26} color={p.accentText} /></span><span style={{ fontSize: `calc(${21} * 1px * var(--slide-fs, 1))`, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase" }}>One step</span></div>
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
/* 2. Newsletter Push                                                         */
/* -------------------------------------------------------------------------- */

export function NewsletterPush({ ctx }: DesignProps) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const decor = (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 54px, ${hexA(p.text, 0.045)} 54px, ${hexA(p.text, 0.045)} 56px)` }} />
      <div style={{ position: "absolute", right: -130, top: -140, width: 420, height: 420, borderRadius: "50%", border: `3px solid ${hexA(p.accent, 0.18)}` }} />
      <div style={{ position: "absolute", left: -110, bottom: -120, width: 300, height: 300, borderRadius: "50%", background: hexA(p.accent, 0.1) }} />
    </>
  );
  const header = <BrandRow ctx={ctx} pill pillBg={p.surface} pillBorder={hexA(p.text, 0.08)} />;
  const stamp = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, border: `3px solid ${p.accent}`, color: p.accent, padding: "9px 16px", borderRadius: 8, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.12em", textTransform: "uppercase", transform: "rotate(-2deg)" }}>{label}</span>
  );
  const subscribeBtn = (label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, background: p.accent, color: p.accentText, padding: "15px 30px", borderRadius: 12, fontFamily: fonts.body, fontWeight: 800, fontSize: `calc(${27} * 1px * var(--slide-fs, 1))`, boxShadow: `0 16px 34px -18px ${hexA(p.accent, 0.85)}` }}>{label}<ArrowIcon size={24} color={p.accentText} /></span>
  );
  const mailCard = (children: React.ReactNode) => (
    <div style={{ background: p.bg, borderRadius: 20, border: `2px solid ${hexA(p.text, 0.12)}`, boxShadow: `0 28px 60px -42px ${hexA(p.text, 0.55)}`, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px 20px", borderBottom: `2px solid ${hexA(p.text, 0.09)}`, background: hexA(p.surface, 0.55) }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: `calc(${20} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.text }}><MailIcon size={20} color={p.accent} />Weekly letter</span>
        <span style={{ fontSize: `calc(${18} * 1px * var(--slide-fs, 1))`, fontWeight: 600, color: p.muted }}>Inbox · {pageLabel(ctx)}</span>
      </div>
      {children}
    </div>
  );

  if (slide.layout === "cover") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>{stamp("Newsletter")}<span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, letterSpacing: "0.12em", textTransform: "uppercase", color: p.muted }}>Issue #01</span></div>
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 14, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Your hook headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 88 : 102, 56, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.04, letterSpacing: "-0.025em", color: p.text }} />
          <div style={{ width: 100, height: 3, background: p.accent, marginTop: 26 }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="A short promise (optional)" style={{ marginTop: 24, fontSize: `calc(${square ? 29 : 33} * 1px * var(--slide-fs, 1))`, lineHeight: 1.52, color: p.muted, maxWidth: 820 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 36 }}>
            {handle ? subscribeBtn(handle) : <span style={{ fontSize: `calc(${26} * 1px * var(--slide-fs, 1))`, fontWeight: 700, color: p.accent }}>Subscribe →</span>}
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
          {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 10, letterSpacing: "0.16em" }} />}
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="List headline" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 66 : 78, 44, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.02em", color: p.text, marginBottom: n > 4 ? 18 : 26 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: n > 4 ? 8 : 11 }}>
            {bullets.map((b, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, background: p.bg, borderRadius: 16, padding: n > 4 ? "11px 18px" : "15px 20px", border: `2px solid ${hexA(p.text, 0.09)}` }}>
                <span style={{ width: n > 4 ? 34 : 40, height: n > 4 ? 34 : 40, borderRadius: 12, background: hexA(p.accent, 0.14), display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><MailIcon size={n > 4 ? 18 : 21} color={p.accent} /></span>
                <span style={{ flex: 1, fontSize: `calc(${body} * 1px * var(--slide-fs, 1))`, lineHeight: 1.3, fontWeight: 500, color: p.text }}><Highlighted text={b} hl={p.accent} /></span>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.accent, flexShrink: 0 }} />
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
          {mailCard(
            <div style={{ padding: square ? "32px 32px" : "42px 40px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>{stamp("This issue")}<span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, color: hexA(p.accent, 0.7) }}>No. {String(ctx.index).padStart(2, "0")}</span></div>
              {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, letterSpacing: "0.16em" }} />}
              <T ctx={ctx} field="headline" hl={p.accent} placeholder="Subject line" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 28, 1.3)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.1, letterSpacing: "-0.02em", color: p.text }} />
              <T ctx={ctx} field="body" hl={p.accent} placeholder="Explain it in a sentence or two" style={{ marginTop: 22, fontSize: `calc(${square ? 28 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.56, color: p.muted }} />
              <div style={{ marginTop: 28 }}>{subscribeBtn("Read the letter")}</div>
            </div>
          )}
        </div>
      </Stage>
    );
  }

  if (slide.layout === "image") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ position: "relative", background: p.bg, padding: 16, border: `2px solid ${hexA(p.text, 0.14)}`, borderRadius: 12, boxShadow: `0 26px 56px -40px ${hexA(p.text, 0.55)}` }}>
            <ImageSlot ctx={ctx} style={{ height: imgHeight(dims, square, 350, 450), borderRadius: 6 }} />
            <div style={{ position: "absolute", right: 26, top: 26 }}>{stamp("Postcard")}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14 }}>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: p.accent }}>From the editor</span>
              <span style={{ fontSize: `calc(${19} * 1px * var(--slide-fs, 1))`, color: p.muted }}>{stripMarkers(slide.kicker ?? "") || "Weekly dispatch"}</span>
            </div>
          </div>
          <T ctx={ctx} field="headline" hl={p.accent} placeholder="Caption headline" style={{ marginTop: 26, fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 58 : 68, 42, 26, 1.25)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.08, letterSpacing: "-0.02em", color: p.text }} />
          <T ctx={ctx} field="body" hl={p.accent} placeholder="Short caption (optional)" style={{ marginTop: 10, fontSize: `calc(${square ? 27 : 30} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
        </div>
      </Stage>
    );
  }

  if (slide.layout === "quote") {
    return (
      <Stage ctx={ctx} decor={decor}>
        {header}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {mailCard(
            <div style={{ padding: square ? "38px 36px" : "48px 44px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}><span style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${112} * 1px * var(--slide-fs, 1))`, lineHeight: 0.55, color: p.accent, height: 64 }}>&ldquo;</span>{stamp("Reader mail")}</div>
              <T ctx={ctx} field="headline" hl={p.accent} hlItalic placeholder="The quote" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 46, 34, 1.48)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.18, letterSpacing: "-0.015em", color: p.text }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 30 }}><span style={{ width: 38, height: 38, borderRadius: "50%", background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><CheckIcon size={20} /></span><T ctx={ctx} field="quoteAuthor" hl={p.accent} placeholder="Who said it" style={{ fontSize: `calc(${25} * 1px * var(--slide-fs, 1))`, fontWeight: 700, letterSpacing: "0.06em", color: p.muted }} /></div>
            </div>
          )}
        </div>
      </Stage>
    );
  }

  return (
    <Stage ctx={ctx} decor={decor}>
      {header}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {mailCard(
          <div style={{ padding: square ? "38px 36px" : "48px 44px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}><span style={{ width: 48, height: 48, borderRadius: 14, background: p.accent, color: p.accentText, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><MailIcon size={24} color={p.accentText} /></span>{stamp("Subscribe")}</div>
            {show(ctx, slide.kicker) && <Kicker ctx={ctx} style={{ marginBottom: 12, letterSpacing: "0.16em" }} />}
            <T ctx={ctx} field="headline" hl={p.accent} placeholder="Call to action" style={{ fontFamily: fonts.heading, fontWeight: 700, fontSize: `calc(${fitHeadline(stripMarkers(slide.headline), square ? 74 : 88, 50, 26, 1.35)} * 1px * var(--slide-fs, 1))`, lineHeight: 1.06, letterSpacing: "-0.025em", color: p.text }} />
            <T ctx={ctx} field="body" hl={p.accent} placeholder="Tell people what to do next (optional)" style={{ marginTop: 20, fontSize: `calc(${square ? 27 : 31} * 1px * var(--slide-fs, 1))`, lineHeight: 1.5, color: p.muted }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 26, background: hexA(p.text, 0.05), border: `2px solid ${hexA(p.text, 0.12)}`, borderRadius: 12, padding: "10px 12px 10px 18px" }}>
              <span style={{ flex: 1, fontSize: `calc(${22} * 1px * var(--slide-fs, 1))`, color: p.muted }}>{handle ? `${handle}@newsletter` : "you@email.com"}</span>
              {subscribeBtn("Join")}
            </div>
          </div>
        )}
      </div>
    </Stage>
  );
}
