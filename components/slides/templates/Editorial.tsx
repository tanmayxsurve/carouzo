"use client";

import {
  BrandMark,
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
  tallScale,
  type SlideCtx,
  type SlideProps,
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";

function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

function EditorialHeader({
  ctx,
  light,
}: {
  ctx: SlideCtx;
  light?: boolean;
}) {
  const { palette: p, fonts, index, total } = ctx;
  const color = light ? "#FFFFFF" : p.text;
  const muted = light ? "rgba(255,255,255,0.82)" : p.muted;
  return (
    <div
      style={{
        borderTop: `3px solid ${light ? "rgba(255,255,255,0.85)" : p.text}`,
        paddingTop: 26,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <BrandMark
        ctx={ctx}
        color={color}
        dotColor={light ? "#FFFFFF" : p.accent}
        style={{
          textTransform: "uppercase",
          letterSpacing: "0.22em",
          fontSize: 23,
          fontWeight: 700,
        }}
      />
      <span
        style={{
          fontFamily: fonts.body,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: "0.16em",
          color: muted,
        }}
      >
        {String(index + 1).padStart(2, "0")} — {String(total).padStart(2, "0")}
      </span>
    </div>
  );
}

export function EditorialTemplate({ ctx }: SlideProps) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const PAD = square ? 70 : 80;
  const hasCoverImage = slide.layout === "cover" && !!slide.image?.src;

  // ---- Cover with full-bleed photo -------------------------------------
  if (hasCoverImage) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: p.bg,
          overflow: "hidden",
          fontFamily: fonts.body,
        }}
      >
        <ImageSlot ctx={ctx} style={{ position: "absolute", inset: 0 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 30%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.88) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: PAD,
            boxSizing: "border-box",
          }}
        >
          <EditorialHeader ctx={ctx} light />
          <div>
            <T
              ctx={ctx}
              field="kicker"
              hl="#FFFFFF"
              placeholder="Kicker"
              style={{
                fontFamily: fonts.body,
                fontWeight: 700,
                fontSize: 27,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: p.accent,
                marginBottom: 28,
              }}
            />
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              hlItalic
              placeholder="Your hook headline"
              style={{
                fontFamily: fonts.heading,
                fontWeight: 600,
                fontSize: fitHeadline(stripMarkers(slide.headline), square ? 92 : 110, 64, 26, 1.5),
                lineHeight: 1.03,
                letterSpacing: "-0.015em",
                color: "#FFFFFF",
              }}
            />
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Short subtitle (optional)"
              style={{
                fontSize: square ? 30 : 34,
                lineHeight: 1.5,
                color: "rgba(255,255,255,0.86)",
                marginTop: 30,
                maxWidth: 880,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ---- Image slide: full-bleed photo + caption card ---------------------
  if (slide.layout === "image") {
    const cardH = Math.round((square ? 300 : 360) * vScale);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: p.bg,
          overflow: "hidden",
          fontFamily: fonts.body,
        }}
      >
        <ImageSlot
          ctx={ctx}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: cardH - 40,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: cardH,
            background: p.bg,
            borderTopLeftRadius: 44,
            borderTopRightRadius: 44,
            padding: `44px ${PAD}px 48px`,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <span
              style={{
                width: 36,
                height: 4,
                background: p.accent,
                borderRadius: 99,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accent}
              placeholder="Label"
              style={{
                fontFamily: fonts.body,
                fontWeight: 700,
                fontSize: 23,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: p.accent,
              }}
            />
            <span
              style={{
                marginLeft: "auto",
                fontFamily: fonts.body,
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: "0.12em",
                color: p.muted,
              }}
            >
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            hlItalic
            placeholder="Caption headline"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 600,
              fontSize: fitHeadline(stripMarkers(slide.headline), square ? 52 : 62, 38, 28, 1.1),
              lineHeight: 1.08,
              letterSpacing: "-0.01em",
              color: p.text,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accent}
            placeholder="Short caption (optional)"
            style={{
              fontSize: square ? 26 : 30,
              lineHeight: 1.45,
              color: p.muted,
              marginTop: 12,
              maxWidth: 880,
            }}
          />
        </div>
      </div>
    );
  }

  // ---- Everything else --------------------------------------------------
  let main: React.ReactNode = null;

  if (slide.layout === "cover") {
    main = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          paddingBottom: square ? 12 : 40,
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
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 30,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 96 : 122, 70, 28, 1.6),
            lineHeight: 1.03,
            letterSpacing: "-0.015em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Short subtitle (optional)"
          style={{
            fontSize: square ? 32 : 36,
            lineHeight: 1.55,
            color: p.muted,
            marginTop: 36,
            maxWidth: 880,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              marginTop: 46,
              paddingTop: 26,
              borderTop: `2px solid ${hexA(p.text, 0.14)}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 28, fontWeight: 600, color: p.text }}>
              {displayHandle(deck.brand.handle)}
            </span>
            <span
              style={{
                fontFamily: fonts.heading,
                fontStyle: "italic",
                fontSize: 30,
                color: p.accent,
              }}
            >
              Swipe →
            </span>
          </div>
        )}
      </div>
    );
  } else if (slide.layout === "text") {
    main = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 16,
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
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 30,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 82 : 94, 56, 28, 1.4),
            lineHeight: 1.1,
            letterSpacing: "-0.012em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 72,
            height: 4,
            background: p.accent,
            borderRadius: 99,
            margin: "36px 0 30px",
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            fontSize: square ? 32 : 36,
            lineHeight: 1.65,
            color: p.text,
            opacity: 0.84,
            maxWidth: 880,
          }}
        />
      </div>
    );
  } else if (slide.layout === "quote") {
    main = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          paddingTop: 16,
          paddingBottom: 16,
        }}
      >
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 200,
            lineHeight: 0.7,
            color: p.accent,
            height: 112,
          }}
        >
          &ldquo;
        </div>
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="The quote"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 500,
            fontStyle: "italic",
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 72 : 84, 50, 34, 1.6),
            lineHeight: 1.24,
            letterSpacing: "-0.01em",
            color: p.text,
            width: "100%",
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Extra context (optional)"
          style={{
            fontSize: 30,
            lineHeight: 1.5,
            color: p.muted,
            marginTop: 30,
            maxWidth: 760,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 46,
          }}
        >
          <span
            style={{
              width: 44,
              height: 3,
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
              fontWeight: 700,
              fontSize: 25,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: p.muted,
            }}
          />
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bulletSize = bullets.length <= 3 ? 38 : bullets.length === 4 ? 35 : 31;
    main = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 12,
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
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 22,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 68 : 78, 48, 28, 1.3),
            lineHeight: 1.08,
            letterSpacing: "-0.012em",
            color: p.text,
            marginBottom: 36,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
                padding: `${bullets.length > 4 ? 16 : 22}px 0`,
                borderTop: `2px solid ${hexA(p.text, 0.13)}`,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.heading,
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: bulletSize + 6,
                  color: p.accent,
                  minWidth: 52,
                  lineHeight: 1.25,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontFamily: fonts.body,
                  fontSize: bulletSize,
                  lineHeight: 1.4,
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
    main = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 16,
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
            fontSize: 26,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: p.accent,
            marginBottom: 28,
          }}
        />
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          hlItalic
          placeholder="Call to action"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 600,
            fontSize: fitHeadline(stripMarkers(slide.headline), square ? 88 : 104, 62, 28, 1.5),
            lineHeight: 1.05,
            letterSpacing: "-0.015em",
            color: p.text,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            fontSize: square ? 32 : 36,
            lineHeight: 1.55,
            color: p.muted,
            marginTop: 34,
            maxWidth: 860,
          }}
        />
        {displayHandle(deck.brand.handle) && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 50,
              background: p.accent,
              color: p.accentText,
              padding: "22px 42px",
              borderRadius: 999,
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: "0.01em",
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
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: PAD,
          boxSizing: "border-box",
        }}
      >
        <EditorialHeader ctx={ctx} />
        {main}
      </div>
    </div>
  );
}
