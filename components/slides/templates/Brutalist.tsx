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

/**
 * Brutalist — thick ink borders, hard offset shadows, chunky sticker blocks.
 */
export function BrutalistTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = square ? 68 : 74;
  const B = 5;

  const ink = p.text;
  const offset = (size: number) => `${size}px ${size}px 0 ${ink}`;
  const block = (bg: string, radius = 18) =>
    ({
      background: bg,
      border: `${B}px solid ${ink}`,
      borderRadius: radius,
      boxShadow: offset(10),
    }) as const;

  const header = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
        gap: 16,
      }}
    >
      <BrandMark
        ctx={ctx}
        style={{
          fontWeight: 800,
          fontSize: 25,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          ...block(p.surface, 12),
          boxShadow: offset(5),
          padding: "10px 20px",
        }}
      />
      <span
        style={{
          fontFamily: fonts.body,
          fontWeight: 800,
          fontSize: 23,
          letterSpacing: "0.08em",
          color: p.bg,
          background: ink,
          padding: "10px 18px",
          borderRadius: 12,
          flexShrink: 0,
        }}
      >
        {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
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
          paddingTop: 20,
          paddingBottom: 20,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            color: p.accentText,
            ...block(p.accent, 14),
            padding: "12px 24px",
            marginBottom: 38,
            fontFamily: fonts.body,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accentText}
            placeholder="Kicker"
            style={{ color: p.accentText }}
          />
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 98 : 112, 66, 28, 1.4),
            lineHeight: 1.0,
            letterSpacing: "-0.045em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            marginTop: 38,
            alignSelf: "flex-start",
            maxWidth: 860,
            background: p.surface,
            border: `${B}px solid ${ink}`,
            borderRadius: 16,
            boxShadow: offset(8),
            padding: "24px 30px",
            fontSize: square ? 30 : 34,
            lineHeight: 1.42,
            fontWeight: 500,
            color: p.text,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 48,
            flexShrink: 0,
          }}
        >
          {displayHandle(deck.brand.handle) && (
            <span
              style={{
                background: ink,
                color: p.bg,
                padding: "14px 28px",
                borderRadius: 12,
                fontSize: 26,
                fontWeight: 700,
                fontFamily: fonts.body,
              }}
            >
              {displayHandle(deck.brand.handle)}
            </span>
          )}
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              fontSize: 28,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              color: p.text,
            }}
          >
            Swipe
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 54,
                height: 54,
                borderRadius: 12,
                background: p.accent,
                color: p.accentText,
                border: `${B}px solid ${ink}`,
                fontSize: 30,
                boxShadow: offset(4),
              }}
            >
              →
            </span>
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
          paddingTop: 20,
          paddingBottom: 20,
        }}
      >
        <div
          style={{
            ...block(p.surface, 26),
            boxShadow: offset(12),
            padding: square ? "44px 44px" : "54px 52px",
          }}
        >
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Section label"
            style={{
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: "0.14em",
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
              fontWeight: 800,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 84 : 94, 56, 28, 1.3),
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              color: p.text,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Explain it in a sentence or two"
            style={{
              marginTop: 30,
              fontSize: square ? 31 : 35,
              lineHeight: 1.48,
              fontWeight: 500,
              color: p.muted,
              maxWidth: 840,
            }}
          />
        </div>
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
          paddingTop: 24,
          paddingBottom: 10,
        }}
      >
        <div
          style={{
            border: `${B}px solid ${ink}`,
            borderRadius: 24,
            boxShadow: offset(10),
            overflow: "hidden",
            background: p.surface,
            flexShrink: 0,
          }}
        >
          <ImageSlot
            ctx={ctx}
            style={{ height: Math.round((square ? 430 : 530) * vScale), borderRadius: 0 }}
          />
        </div>
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Label"
          style={{
            marginTop: 38,
            fontFamily: fonts.body,
            fontWeight: 800,
            fontSize: 23,
            letterSpacing: "0.14em",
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
            marginTop: 12,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 66 : 74, 46, 26, 1.2),
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Short caption (optional)"
          style={{
            marginTop: 16,
            fontSize: 30,
            lineHeight: 1.42,
            fontWeight: 500,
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
          paddingTop: 20,
          paddingBottom: 20,
        }}
      >
        <div
          style={{
            color: p.accentText,
            ...block(p.accent, 26),
            boxShadow: offset(12),
            padding: square ? "44px 44px" : "54px 52px",
            position: "relative",
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 150,
              lineHeight: 0.62,
              height: 86,
              color: p.accentText,
              opacity: 0.9,
            }}
          >
            &ldquo;
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="The quote"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 74 : 84, 50, 32, 1.45),
              lineHeight: 1.05,
              letterSpacing: "-0.035em",
              color: p.accentText,
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 40 }}>
          <span
            style={{
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 25,
              letterSpacing: "0.02em",
              color: p.bg,
              background: ink,
              padding: "12px 24px",
              borderRadius: 12,
            }}
          >
            —
            <T
              ctx={ctx}
              field="quoteAuthor"
              hl={p.bg}
              placeholder="Who said it"
              style={{ display: "inline-block", color: p.bg }}
            />
          </span>
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const tight = bullets.length > 4;
    const bulletSize = bullets.length <= 3 ? 36 : bullets.length === 4 ? 32 : 27;
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 18,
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
            fontWeight: 800,
            fontSize: 23,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 16,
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
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 70 : 80, 48, 26, 1.3),
            lineHeight: 1.02,
            letterSpacing: "-0.04em",
            color: p.text,
            marginBottom: 28,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: tight ? 12 : 18 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: p.surface,
                border: `${B}px solid ${ink}`,
                borderRadius: 16,
                boxShadow: offset(tight ? 3 : 5),
                padding: tight ? "11px 18px" : "16px 20px",
              }}
            >
              <span
                style={{
                  width: tight ? 44 : 52,
                  height: tight ? 44 : 52,
                  borderRadius: 10,
                  background: p.accent,
                  color: p.accentText,
                  border: `3px solid ${ink}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.body,
                  fontWeight: 800,
                  fontSize: tight ? 22 : 26,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: bulletSize,
                  lineHeight: 1.3,
                  fontWeight: 600,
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
          paddingTop: 20,
          paddingBottom: 20,
        }}
      >
        <div
          style={{
            ...block(p.accent, 26),
            boxShadow: offset(12),
            padding: square ? "44px 44px" : "54px 52px",
          }}
        >
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accentText}
            placeholder="Kicker"
            style={{
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: p.accentText,
            }}
          />
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="Call to action"
            style={{
              marginTop: 20,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 88 : 100, 60, 28, 1.35),
              lineHeight: 1.0,
              letterSpacing: "-0.045em",
              color: p.accentText,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Tell people what to do next (optional)"
            style={{
              marginTop: 26,
              fontSize: square ? 30 : 34,
              lineHeight: 1.45,
              fontWeight: 500,
              color: p.accentText,
              opacity: 0.9,
              maxWidth: 820,
            }}
          />
          {displayHandle(deck.brand.handle) && (
            <div
              style={{
                display: "inline-block",
                marginTop: 36,
                background: ink,
                color: p.bg,
                padding: "18px 34px",
                borderRadius: 14,
                fontFamily: fonts.heading,
                fontWeight: 800,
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
      {/* Background accents: dot grid + thick diagonal corner bars */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 1px 1px, ${hexA(p.text, 0.13)} 1px, transparent 0) 0 0 / 26px 26px`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -90,
          top: -90,
          width: 260,
          height: 260,
          borderRadius: 999,
          background: p.accent,
          border: `${B}px solid ${ink}`,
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
      </div>
    </div>
  );
}
