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
 * Aurora — glowing gradient backdrop, glassy cards, oversized modern type.
 */
export function AuroraTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = square ? 78 : 86;

  const glass = {
    background: hexA(p.surface, 0.55),
    border: `2px solid ${hexA(p.text, 0.12)}`,
    backdropFilter: "blur(12px)",
  } as const;

  const header = (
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
          padding: "10px 22px",
          borderRadius: 999,
          ...glass,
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
          paddingTop: 24,
          paddingBottom: 24,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            marginBottom: 42,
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
              fontSize: 25,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: p.accentText,
              background: p.accent,
              padding: "13px 28px",
              borderRadius: 999,
              boxShadow: `0 12px 40px -12px ${hexA(p.accent, 0.8)}`,
            }}
          />
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 98 : 114, 68, 28, 1.35),
            lineHeight: 1.03,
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
            fontSize: square ? 33 : 37,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 38,
            maxWidth: 860,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 52,
            flexShrink: 0,
          }}
        >
          {displayHandle(deck.brand.handle) && (
            <span
              style={{
                color: p.text,
                padding: "14px 30px",
                borderRadius: 999,
                fontSize: 27,
                fontWeight: 600,
                ...glass,
                border: `2px solid ${hexA(p.text, 0.18)}`,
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
            borderRadius: 44,
            padding: square ? "44px 46px" : "54px 56px",
            ...glass,
            boxShadow: `0 30px 80px -40px ${hexA(p.accent, 0.5)}`,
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
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: p.accent,
              marginBottom: 26,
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
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 82 : 92, 56, 28, 1.3),
              lineHeight: 1.06,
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
              fontSize: square ? 32 : 36,
              lineHeight: 1.5,
              color: p.muted,
              marginTop: 32,
              maxWidth: 820,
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
          paddingBottom: 12,
        }}
      >
        <div
          style={{
            padding: 10,
            borderRadius: 42,
            background: `linear-gradient(135deg, ${hexA(p.accent, 0.85)}, ${hexA(p.accent, 0.12)})`,
            flexShrink: 0,
          }}
        >
          <ImageSlot
            ctx={ctx}
            style={{
              height: Math.round((square ? 420 : 540) * vScale),
              borderRadius: 34,
            }}
          />
        </div>
        <T
          ctx={ctx}
          field="kicker"
          hl={p.accent}
          placeholder="Label"
          style={{
            marginTop: 40,
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 24,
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
            marginTop: 14,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 64 : 72, 46, 26, 1.2),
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
            borderRadius: 44,
            padding: square ? "46px 48px" : "58px 60px",
            ...glass,
            boxShadow: `0 30px 80px -40px ${hexA(p.accent, 0.55)}`,
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 170,
              lineHeight: 0.6,
              height: 96,
              color: p.accent,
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
              fontWeight: 600,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 72 : 82, 50, 32, 1.45),
              lineHeight: 1.14,
              letterSpacing: "-0.03em",
              color: p.text,
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 44 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 99,
                background: p.accent,
                boxShadow: `0 0 24px ${hexA(p.accent, 0.8)}`,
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
                letterSpacing: "0.04em",
                color: p.muted,
              }}
            />
          </div>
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
          paddingTop: 24,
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
            fontSize: 25,
            letterSpacing: "0.16em",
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
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 72 : 82, 50, 26, 1.3),
            lineHeight: 1.06,
            letterSpacing: "-0.035em",
            color: p.text,
            marginBottom: 38,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: bullets.length > 4 ? 16 : 22 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                padding: "20px 26px",
                borderRadius: 26,
                ...glass,
              }}
            >
              <span
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 18,
                  background: `linear-gradient(135deg, ${p.accent}, ${hexA(p.accent, 0.55)})`,
                  color: p.accentText,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 26,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: bulletSize,
                  lineHeight: 1.35,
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
          placeholder="Call to action"
          style={{
            marginTop: 24,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 92 : 104, 62, 28, 1.35),
            lineHeight: 1.04,
            letterSpacing: "-0.04em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            marginTop: 32,
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 840,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 50,
              background: `linear-gradient(135deg, ${p.accent}, ${hexA(p.accent, 0.65)})`,
              color: p.accentText,
              padding: "24px 46px",
              borderRadius: 999,
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: 40,
              boxShadow: `0 20px 60px -18px ${hexA(p.accent, 0.85)}`,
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
      {/* Glow layers */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(70% 55% at 88% 4%, ${hexA(p.accent, 0.42)} 0%, transparent 62%), radial-gradient(65% 55% at 4% 98%, ${hexA(p.surface, 0.95)} 0%, transparent 64%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -160,
          top: -180,
          width: 520,
          height: 520,
          borderRadius: "50%",
          border: `2px solid ${hexA(p.accent, 0.28)}`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -60,
          top: -80,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${hexA(p.accent, 0.35)} 0%, transparent 70%)`,
          filter: "blur(20px)",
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
              justifyContent: "flex-end",
              flexShrink: 0,
              marginTop: 30,
            }}
          >
            <span
              style={{
                fontSize: 26,
                fontWeight: 600,
                letterSpacing: "0.04em",
                color: p.muted,
              }}
            >
              Slide {index + 1} of {total}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
