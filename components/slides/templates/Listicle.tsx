"use client";

import {
  BrandMark,
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  tallScale,
  type SlideProps,
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";

function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

export function ListicleTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = 76;
  const progress = ((index + 1) / Math.max(1, total)) * 100;

  const header = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
        position: "relative",
        zIndex: 1,
      }}
    >
      <BrandMark ctx={ctx} />
      <span
        style={{
          background: p.surface,
          color: p.muted,
          padding: "10px 24px",
          borderRadius: 999,
          fontFamily: fonts.body,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: "0.08em",
        }}
      >
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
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
          paddingTop: 12,
          position: "relative",
          zIndex: 1,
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
            fontSize: 28,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Your hook headline"
          style={{
            marginTop: 28,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 104 : 122, 74, 26, 1.5),
            lineHeight: 0.99,
            letterSpacing: "-0.04em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            marginTop: 36,
            fontSize: square ? 34 : 38,
            lineHeight: 1.45,
            color: p.muted,
            maxWidth: 840,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 56,
          }}
        >
          {displayHandle(deck.brand.handle) ? (
            <span
              style={{
                background: p.surface,
                color: p.text,
                padding: "16px 32px",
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
              justifyContent: "center",
              width: 76,
              height: 76,
              borderRadius: "50%",
              background: p.accent,
              color: p.accentText,
              fontFamily: fonts.heading,
              fontSize: 38,
              fontWeight: 700,
            }}
          >
            →
          </span>
        </div>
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
          paddingTop: 12,
          position: "relative",
          zIndex: 1,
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
            fontSize: 27,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Key idea"
          style={{
            marginTop: 26,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 86 : 98, 58, 28, 1.4),
            lineHeight: 1.02,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            marginTop: 34,
            fontSize: square ? 34 : 38,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 880,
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
          paddingTop: 12,
          position: "relative",
          zIndex: 1,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Caption headline"
          style={{
            marginTop: 16,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 68 : 78, 46, 24, 1.25),
            lineHeight: 1.02,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <ImageSlot
          ctx={ctx}
          style={{
            height: Math.round((square ? 420 : 560) * vScale),
            borderRadius: 44,
            marginTop: 32,
            flexShrink: 0,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Short caption (optional)"
          style={{
            marginTop: 26,
            fontSize: 31,
            lineHeight: 1.4,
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
          paddingTop: 12,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            background: p.accent,
            color: p.accentText,
            borderRadius: 48,
            padding: square ? "50px 48px" : "64px 56px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: 34,
              top: -10,
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: 230,
              lineHeight: 1,
              color: p.accentText,
              opacity: 0.18,
              pointerEvents: "none",
            }}
          >
            &rdquo;
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            hlItalic
            placeholder="The quote"
            style={{
              position: "relative",
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 64 : 76, 46, 32, 1.4),
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: p.accentText,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Extra context (optional)"
            style={{
              position: "relative",
              marginTop: 26,
              fontSize: 31,
              lineHeight: 1.45,
              color: p.accentText,
              opacity: 0.85,
            }}
          />
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, marginTop: 42 }}>
            <span
              style={{
                width: 40,
                height: 4,
                background: p.accentText,
                borderRadius: 99,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <T
              ctx={ctx}
              field="quoteAuthor"
              hl={p.accentText}
              placeholder="Who said it"
              style={{
                fontFamily: fonts.body,
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: "0.04em",
                color: p.accentText,
              }}
            />
          </div>
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const compact = bullets.length > 4;
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 8,
          position: "relative",
          zIndex: 1,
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
            fontSize: 25,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: p.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="List headline"
          style={{
            marginTop: 18,
            marginBottom: 34,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 66 : 76, 48, 26, 1.3),
            lineHeight: 1.02,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: compact ? 16 : 20 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                background: p.surface,
                borderRadius: 30,
                padding: compact ? "20px 28px" : "26px 30px",
              }}
            >
              <span
                style={{
                  width: compact ? 58 : 68,
                  height: compact ? 58 : 68,
                  borderRadius: 20,
                  background: p.accent,
                  color: p.accentText,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.heading,
                  fontWeight: 700,
                  fontSize: compact ? 28 : 34,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: compact ? 31 : 36,
                  lineHeight: 1.3,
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
          paddingTop: 12,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            background: p.accent,
            color: p.accentText,
            borderRadius: 48,
            padding: square ? "52px 50px" : "72px 60px",
          }}
        >
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accentText}
            placeholder="Kicker"
            style={{
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: p.accentText,
              opacity: 0.85,
            }}
          />
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            hlItalic
            placeholder="Call to action"
            style={{
              marginTop: 24,
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 82 : 98, 58, 26, 1.45),
              lineHeight: 1.0,
              letterSpacing: "-0.04em",
              color: p.accentText,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Tell people what to do next (optional)"
            style={{
              marginTop: 30,
              fontSize: 34,
              lineHeight: 1.45,
              color: p.accentText,
              opacity: 0.9,
              maxWidth: 820,
            }}
          />
          {displayHandle(deck.brand.handle) && (
            <div
              style={{
                display: "inline-block",
                marginTop: 46,
                background: p.accentText,
                color: p.accent,
                padding: "20px 42px",
                borderRadius: 999,
                fontFamily: fonts.heading,
                fontWeight: 700,
                fontSize: 36,
              }}
            >
              {displayHandle(deck.brand.handle)}
            </div>
          )}
        </div>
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
      {/* progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 12,
          background: p.surface,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: p.accent,
          }}
        />
      </div>
      {/* decorative block */}
      <div
        style={{
          position: "absolute",
          right: -90,
          bottom: 180,
          width: 280,
          height: 280,
          borderRadius: 70,
          background: p.surface,
          transform: "rotate(14deg)",
          opacity: 0.55,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: PAD,
          boxSizing: "border-box",
        }}
      >
        {header}
        {content}
      </div>
    </div>
  );
}
