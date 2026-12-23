"use client";

import {
  BrandMark,
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
  tallScale,
  type SlideProps,
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";

function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

export function MinimalTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = square ? 92 : 104;

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: p.accent,
            marginBottom: 40,
          }}
        />
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Kicker"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 24,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 90 : 106, 68, 28, 1.4),
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            fontSize: square ? 34 : 37,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 34,
            maxWidth: 820,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 52 }}>
          {displayHandle(deck.brand.handle) && (
            <span
              style={{
                border: `2px solid ${hexA(p.text, 0.16)}`,
                color: p.text,
                padding: "14px 30px",
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 600,
              }}
            >
              {displayHandle(deck.brand.handle)}
            </span>
          )}
          <span style={{ fontSize: 27, fontWeight: 600, color: p.muted }}>
            Swipe →
          </span>
        </div>
      </div>
    );
  } else if (slide.layout === "text") {
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Section label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 24,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 80 : 90, 56, 28, 1.4),
            lineHeight: 1.08,
            letterSpacing: "-0.028em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            fontSize: square ? 33 : 37,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 40,
            paddingLeft: 32,
            borderLeft: `5px solid ${p.accent}`,
            maxWidth: 860,
          }}
        />
      </div>
    );
  } else if (slide.layout === "image") {
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <ImageSlot
          ctx={ctx}
          style={{
            height: Math.round((square ? 430 : 560) * vScale),
            borderRadius: 34,
            flexShrink: 0,
          }}
        />
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Label"
          style={{
            marginTop: 42,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Caption headline"
          style={{
            marginTop: 14,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 62 : 70, 46, 26, 1.15),
            lineHeight: 1.1,
            letterSpacing: "-0.025em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Short caption (optional)"
          style={{
            marginTop: 18,
            fontSize: 31,
            lineHeight: 1.45,
            color: p.muted,
          }}
        />
      </div>
    );
  } else if (slide.layout === "quote") {
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div
          style={{
            width: 84,
            height: 8,
            borderRadius: 99,
            background: p.accent,
            marginBottom: 44,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="The quote"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 68 : 80, 50, 34, 1.4),
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Extra context (optional)"
          style={{
            fontSize: 32,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 30,
            maxWidth: 800,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 46 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 99,
              background: p.accent,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <T
            ctx={ctx}
            field="quoteAuthor"
            hl={p.accent}
            placeholder="Who said it"
            style={{
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 28,
              letterSpacing: "0.03em",
              color: p.muted,
            }}
          />
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bulletSize = bullets.length <= 3 ? 38 : bullets.length === 4 ? 35 : 31;
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Section label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 20,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 70 : 82, 50, 26, 1.3),
            lineHeight: 1.08,
            letterSpacing: "-0.028em",
            color: p.text,
            marginBottom: 42,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: bullets.length > 4 ? 20 : 26 }}>
          {bullets.map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 24 }}>
              <span
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 999,
                  background: hexA(p.accent, 0.14),
                  color: p.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: bulletSize,
                  lineHeight: 1.4,
                  fontWeight: 500,
                  color: p.text,
                }}
              >
                <Highlighted text={b} hl={p.accent} />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    content = (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Kicker"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 24,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Call to action"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 86 : 100, 62, 28, 1.35),
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            fontSize: square ? 33 : 37,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 32,
            maxWidth: 820,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 50,
              background: p.text,
              color: p.bg,
              padding: "22px 42px",
              borderRadius: 22,
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: 38,
            }}
          >
            {displayHandle(deck.brand.handle)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: p.bg,
        color: p.text,
        fontFamily: fonts.body,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 34,
          border: `3px solid ${hexA(p.text, 0.13)}`,
          borderRadius: 46,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: PAD,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <BrandMark ctx={ctx} style={{ fontWeight: 700, fontSize: 26 }} />
          <span
            style={{
              fontFamily: fonts.body,
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: p.muted,
            }}
          >
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
        {content}
      </div>
    </div>
  );
}
