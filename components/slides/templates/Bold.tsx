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

export function BoldTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = 84;

  const header = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <BrandMark ctx={ctx} />
      <div
        style={{
          fontFamily: fonts.body,
          fontSize: 26,
          fontWeight: 600,
          letterSpacing: "0.12em",
          color: p.muted,
        }}
      >
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
    </div>
  );

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accentText}
          placeholder="Kicker"
          style={{
            alignSelf: "flex-start",
            background: p.accent,
            color: p.accentText,
            padding: "12px 28px",
            borderRadius: 999,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginBottom: 44,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 100 : 118, 70, 30, 1.3),
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            fontSize: square ? 34 : 38,
            lineHeight: 1.45,
            color: p.muted,
            marginTop: 40,
            maxWidth: 880,
          }}
        />
      </div>
    );
  } else if (slide.layout === "text") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 34 }}>
          <span
            style={{
              width: 48,
              height: 6,
              borderRadius: 99,
              background: p.accent,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Section label"
            style={{
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 27,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: p.muted,
            }}
          />
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 88 : 98, 58, 28, 1.3),
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            fontSize: square ? 34 : 38,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 38,
            maxWidth: 900,
          }}
        />
      </div>
    );
  } else if (slide.layout === "image") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 28,
          paddingBottom: 12,
        }}
      >
        <ImageSlot
          ctx={ctx}
          style={{
            height: Math.round((square ? 430 : 560) * vScale),
            borderRadius: 40,
            flexShrink: 0,
          }}
        />
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Label"
          style={{
            marginTop: 46,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.16em",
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
            marginTop: 18,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 68 : 76, 46, 26, 1.2),
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Short caption (optional)"
          style={{
            marginTop: 20,
            fontSize: 32,
            lineHeight: 1.45,
            color: p.muted,
          }}
        />
      </div>
    );
  } else if (slide.layout === "quote") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 210,
            lineHeight: 0.72,
            color: p.accent,
            height: 140,
            letterSpacing: "-0.04em",
          }}
        >
          &ldquo;
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="The quote"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 78 : 88, 52, 34, 1.5),
            lineHeight: 1.12,
            letterSpacing: "-0.025em",
            color: p.text,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 50 }}>
          <span
            style={{
              width: 52,
              height: 4,
              background: p.accent,
              borderRadius: 99,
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
              letterSpacing: "0.08em",
              color: p.muted,
            }}
          />
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bulletSize = bullets.length <= 3 ? 42 : bullets.length === 4 ? 38 : 34;
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 16,
          paddingBottom: 16,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Section label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 24,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 74 : 84, 50, 28, 1.25),
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: 44,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 26,
                paddingBottom: 22,
                borderBottom:
                  i === bullets.length - 1
                    ? "none"
                    : `2px solid ${hexA(p.text, 0.09)}`,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: bulletSize - 4,
                  color: p.accent,
                  minWidth: 62,
                  lineHeight: 1.3,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: bulletSize,
                  lineHeight: 1.32,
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
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Kicker"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 27,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Call to action"
          style={{
            marginTop: 28,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 96 : 110, 64, 28, 1.3),
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            marginTop: 36,
            fontSize: square ? 34 : 38,
            lineHeight: 1.45,
            color: p.muted,
            maxWidth: 880,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 52,
              background: p.accent,
              color: p.accentText,
              padding: "24px 44px",
              borderRadius: 28,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 44,
              letterSpacing: "-0.01em",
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
          inset: 0,
          background: `radial-gradient(circle at 88% 6%, ${hexA(p.surface, 0.9)} 0%, transparent 42%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -120,
          bottom: -140,
          width: 420,
          height: 420,
          borderRadius: "50%",
          border: `3px solid ${hexA(p.accent, 0.16)}`,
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
        {header}
        {content}
        {slide.layout === "cover" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            {displayHandle(deck.brand.handle) ? (
              <span
                style={{
                  border: `2px solid ${hexA(p.text, 0.18)}`,
                  color: p.muted,
                  padding: "14px 30px",
                  borderRadius: 999,
                  fontSize: 28,
                  fontWeight: 600,
                }}
              >
                {displayHandle(deck.brand.handle)}
              </span>
            ) : (
              <span />
            )}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                fontWeight: 700,
                fontSize: 30,
                color: p.text,
              }}
            >
              Swipe
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: p.accent,
                  color: p.accentText,
                  fontSize: 32,
                }}
              >
                →
              </span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
