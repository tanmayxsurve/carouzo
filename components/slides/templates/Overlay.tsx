"use client";

import {
  BrandMark,
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
  type SlideProps,
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";

function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

type Tone = {
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  line: string;
};

/**
 * Photo Overlay — full-bleed photography with a dark scrim and white type.
 * Slides without a photo fall back to a rich palette-tinted backdrop.
 */
export function OverlayTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const PAD = square ? 78 : 86;

  const hasPhoto = !!slide.image?.src;
  const photoDriven = hasPhoto && (slide.layout === "cover" || slide.layout === "image");

  const tone: Tone = photoDriven
    ? {
        text: "#FFFFFF",
        muted: "rgba(255,255,255,0.78)",
        accent: p.accent,
        onAccent: p.accentText,
        line: "rgba(255,255,255,0.28)",
      }
    : {
        text: p.text,
        muted: p.muted,
        accent: p.accent,
        onAccent: p.accentText,
        line: hexA(p.text, 0.16),
      };

  const showHeaderOnPhoto = photoDriven;
  const headerColor = showHeaderOnPhoto ? tone.text : p.text;
  const headerMuted = showHeaderOnPhoto ? tone.muted : p.muted;

  const header = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
        position: "relative",
        zIndex: 2,
      }}
    >
      <BrandMark
        ctx={ctx}
        color={headerColor}
        dotColor={p.accent}
        style={{ fontWeight: 700, fontSize: 24, letterSpacing: "0.1em", textTransform: "uppercase" }}
      />
      <span
        style={{
          fontFamily: fonts.body,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: "0.14em",
          color: headerMuted,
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
          justifyContent: "flex-end",
          paddingTop: 24,
          paddingBottom: 18,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginBottom: 30,
          }}
        >
          <span style={{ width: 54, height: 5, borderRadius: 99, background: tone.accent, flexShrink: 0 }} />
          <T
            ctx={ctx}
            field="kicker"
            hl={tone.accent}
            placeholder="Kicker"
            style={{
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 25,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: tone.accent,
            }}
          />
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 96 : 112, 66, 28, 1.35),
            lineHeight: 1.03,
            letterSpacing: "-0.035em",
            color: tone.text,
            textShadow: photoDriven ? "0 2px 24px rgba(0,0,0,0.35)" : undefined,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={tone.accent}
          placeholder="A short promise (optional)"
          style={{
            marginTop: 32,
            fontSize: square ? 32 : 36,
            lineHeight: 1.48,
            color: tone.muted,
            maxWidth: 840,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 46,
            paddingTop: 26,
            borderTop: `2px solid ${tone.line}`,
            flexShrink: 0,
          }}
        >
          {displayHandle(deck.brand.handle) ? (
            <span style={{ fontSize: 27, fontWeight: 600, color: tone.muted }}>
              {displayHandle(deck.brand.handle)}
            </span>
          ) : (
            <span />
          )}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14, fontSize: 27, fontWeight: 700, color: tone.text }}>
            Swipe
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 52,
                height: 52,
                borderRadius: 999,
                background: tone.accent,
                color: tone.onAccent,
                fontSize: 28,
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
          position: "relative",
          zIndex: 2,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={tone.accent}
          placeholder="Section label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: tone.accent,
            marginBottom: 28,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 84 : 96, 56, 28, 1.3),
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
            color: tone.text,
          }}
        />
        <div
          style={{
            width: 84,
            height: 5,
            borderRadius: 99,
            background: tone.accent,
            marginTop: 40,
            marginBottom: 34,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={tone.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: tone.muted,
            maxWidth: 850,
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
          paddingTop: 24,
          paddingBottom: 18,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div style={{ flex: 1 }} />
        <T
          ctx={ctx}
          field="kicker"
          hl={tone.accent}
          placeholder="Label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: tone.accent,
            marginBottom: 16,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="Caption headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 72 : 84, 50, 26, 1.25),
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: tone.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={tone.accent}
          placeholder="Short caption (optional)"
          style={{
            marginTop: 22,
            fontSize: 31,
            lineHeight: 1.45,
            color: tone.muted,
            maxWidth: 840,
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
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 190,
            lineHeight: 0.62,
            height: 110,
            color: tone.accent,
            letterSpacing: "-0.04em",
          }}
        >
          &ldquo;
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="The quote"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 78 : 90, 54, 32, 1.45),
            lineHeight: 1.12,
            letterSpacing: "-0.025em",
            color: tone.text,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 44 }}>
          <span style={{ width: 48, height: 4, background: tone.accent, borderRadius: 99, flexShrink: 0 }} />
          <T
            ctx={ctx}
            field="quoteAuthor"
            hl={tone.accent}
            placeholder="Who said it"
            style={{
              fontFamily: fonts.body,
              fontWeight: 600,
              fontSize: 28,
              letterSpacing: "0.06em",
              color: tone.muted,
            }}
          />
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bulletSize = bullets.length <= 3 ? 38 : bullets.length === 4 ? 34 : 30;
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
          zIndex: 2,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={tone.accent}
          placeholder="Section label"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: tone.accent,
            marginBottom: 18,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 74 : 84, 50, 26, 1.3),
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: tone.text,
            marginBottom: 38,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: bullets.length > 4 ? 16 : 22 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
                paddingBottom: bullets.length > 4 ? 14 : 20,
                borderBottom: i === bullets.length - 1 ? "none" : `2px solid ${tone.line}`,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: bulletSize - 4,
                  color: tone.accent,
                  minWidth: 56,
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
                  color: tone.text,
                }}
              >
                <Highlighted text={b} hl={tone.accent} />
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
          position: "relative",
          zIndex: 2,
        }}
      >
        <T
          ctx={ctx}
          field="kicker"
          hl={tone.accent}
          placeholder="Kicker"
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: tone.accent,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={tone.accent}
          placeholder="Call to action"
          style={{
            marginTop: 24,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 94 : 108, 64, 28, 1.35),
            lineHeight: 1.03,
            letterSpacing: "-0.035em",
            color: tone.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={tone.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            marginTop: 32,
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: tone.muted,
            maxWidth: 840,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 48,
              background: tone.accent,
              color: tone.onAccent,
              padding: "22px 42px",
              borderRadius: 999,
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
        color: tone.text,
        fontFamily: fonts.body,
        overflow: "hidden",
      }}
    >
      {photoDriven ? (
        <>
          <ImageSlot
            ctx={ctx}
            style={{ position: "absolute", inset: 0, background: "#0B0D10" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(180deg, rgba(6,8,12,0.42) 0%, rgba(6,8,12,0.18) 32%, rgba(6,8,12,0.78) 100%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(90deg, rgba(6,8,12,0.45) 0%, transparent 55%)`,
              pointerEvents: "none",
            }}
          />
        </>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(70% 55% at 85% 8%, ${hexA(p.accent, 0.28)} 0%, transparent 60%), radial-gradient(60% 50% at 8% 96%, ${hexA(p.surface, 0.85)} 0%, transparent 62%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -140,
              bottom: -170,
              width: 460,
              height: 460,
              borderRadius: "50%",
              border: `2px solid ${hexA(p.accent, 0.3)}`,
              pointerEvents: "none",
            }}
          />
        </>
      )}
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
