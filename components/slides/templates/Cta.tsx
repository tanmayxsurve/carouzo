"use client";

import {
  Highlighted,
  ImageSlot,
  T,
  fitHeadline,
  hexA,
  type SlideCtx,
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";
import type { TemplateDef } from "@/lib/templates";
import { Shell, TopBar, displayHandle, imgHeight, show } from "./base";

function Check({ color, bg, size = 34 }: { color: string; bg: string; size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: bg,
        color,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg
        width={size * 0.52}
        height={size * 0.52}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

export function CtaTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  const { slide, deck, palette: p, fonts } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);

  const handleButton = (size: "sm" | "lg" = "lg") => {
    if (!handle) return null;
    const fs = size === "lg" ? (square ? 32 : 36) : square ? 25 : 28;
    const pad = size === "lg" ? (square ? "18px 34px" : "20px 38px") : "12px 24px";
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          background: p.accent,
          color: p.accentText,
          padding: pad,
          borderRadius: 999,
          fontFamily: fonts.heading,
          fontWeight: 800,
          fontSize: fs,
          boxShadow: `0 20px 44px -24px ${hexA(p.accent, 0.9)}`,
        }}
      >
        {handle}
        <span>→</span>
      </div>
    );
  };

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 14,
          paddingBottom: 14,
        }}
      >
        {show(ctx, slide.kicker) && (
          <div
            style={{
              alignSelf: "flex-start",
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              background: p.accent,
              color: p.accentText,
              padding: "12px 26px",
              borderRadius: 999,
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 23,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 32,
            }}
          >
            <T ctx={ctx} field="kicker" hl={p.accentText} />
          </div>
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your offer headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 92 : 108,
              62,
              28,
              1.35
            ),
            lineHeight: 1.03,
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
            marginTop: 32,
            fontSize: square ? 31 : 35,
            lineHeight: 1.48,
            color: p.muted,
            maxWidth: 860,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginTop: 46,
            flexWrap: "wrap",
          }}
        >
          {handleButton()}
          <span style={{ fontSize: 26, fontWeight: 700, color: p.muted }}>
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
        }}
      >
        <div
          style={{
            background: p.surface,
            borderRadius: 38,
            padding: square ? "42px 40px" : "52px 48px",
            border: `3px solid ${p.accent}`,
          }}
        >
          {show(ctx, slide.kicker) && (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accent}
              placeholder="Section label"
              style={{
                fontFamily: fonts.body,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: p.accent,
                marginBottom: 18,
              }}
            />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Key idea"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 74 : 84,
                50,
                28,
                1.3
              ),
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
              marginTop: 26,
              fontSize: square ? 29 : 33,
              lineHeight: 1.5,
              color: p.muted,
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
        }}
      >
        <ImageSlot
          ctx={ctx}
          style={{
            height: imgHeight(dims, square, 380, 480),
            borderRadius: 32,
            flexShrink: 0,
          }}
        />
        {show(ctx, slide.kicker) && (
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Label"
            style={{
              marginTop: 34,
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: p.accent,
            }}
          />
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Caption headline"
          style={{
            marginTop: 12,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 60 : 70,
              44,
              26,
              1.25
            ),
            lineHeight: 1.07,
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
            marginTop: 14,
            fontSize: square ? 28 : 31,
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
        }}
      >
        <div
          style={{
            background: p.surface,
            borderRadius: 38,
            padding: square ? "44px 40px" : "54px 48px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 160,
              lineHeight: 0.62,
              color: p.accent,
              height: 96,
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
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 66 : 78,
                46,
                32,
                1.45
              ),
              lineHeight: 1.14,
              letterSpacing: "-0.025em",
              color: p.text,
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 32,
            }}
          >
            <span
              style={{
                width: 40,
                height: 4,
                borderRadius: 99,
                background: p.accent,
                flexShrink: 0,
              }}
            />
            <T
              ctx={ctx}
              field="quoteAuthor"
              hl={p.accent}
              placeholder="Who said it"
              style={{
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: p.muted,
              }}
            />
          </div>
        </div>
      </div>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bSize = square
      ? bullets.length <= 3
        ? 30
        : bullets.length === 4
          ? 27
          : 23
      : bullets.length <= 3
        ? 35
        : bullets.length === 4
          ? 30
          : bullets.length === 5
            ? 26
            : 22;
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {show(ctx, slide.kicker) && (
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Section label"
            style={{
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: p.accent,
              marginBottom: 12,
            }}
          />
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 64 : 74,
              44,
              26,
              1.25
            ),
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 18 : 28,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: bullets.length > 4 ? 8 : 12,
          }}
        >
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                background: p.surface,
                borderRadius: 16,
                padding: bullets.length > 4 ? "10px 18px" : "14px 20px",
              }}
            >
              <Check color={p.accentText} bg={p.accent} size={34} />
              <span
                style={{
                  fontSize: bSize,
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
        {handle && (
          <div style={{ marginTop: 28 }}>{handleButton("sm")}</div>
        )}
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
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            background: p.accent,
            color: p.accentText,
            borderRadius: 44,
            padding: square ? "48px 40px" : "60px 50px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {show(ctx, slide.kicker) && (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accentText}
              placeholder="Kicker"
              style={{
                fontFamily: fonts.body,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: p.accentText,
                opacity: 0.82,
                marginBottom: 18,
              }}
            />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="Call to action"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 80 : 94,
                54,
                26,
                1.35
              ),
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: p.accentText,
            }}
          />
          <T
            ctx={ctx}
            field="body"
            hl={p.accentText}
            placeholder="Tell people what to do next (optional)"
            style={{
              marginTop: 22,
              fontSize: square ? 29 : 33,
              lineHeight: 1.46,
              color: p.accentText,
              opacity: 0.88,
              maxWidth: 760,
            }}
          />
          {handle && (
            <div
              style={{
                marginTop: 34,
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                background: p.accentText,
                color: p.accent,
                padding: "18px 36px",
                borderRadius: 999,
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: square ? 30 : 34,
              }}
            >
              {handle}
              <span>→</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Shell ctx={ctx} template={template}>
      <TopBar ctx={ctx} pill />
      {content}
    </Shell>
  );
}
