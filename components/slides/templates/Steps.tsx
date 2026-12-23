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

function Check({ color, bg, size = 44 }: { color: string; bg: string; size?: number }) {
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

export function StepsTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const handle = displayHandle(deck.brand.handle);
  const page = String(index + 1).padStart(2, "0");

  const progressDots = (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {Array.from({ length: Math.min(6, Math.max(4, total)) }).map((_, i) => (
        <span
          key={i}
          style={{
            width: i === 0 ? 34 : 12,
            height: 12,
            borderRadius: 99,
            background: i === 0 ? p.accent : hexA(p.text, 0.16),
          }}
        />
      ))}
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
          paddingTop: 16,
          paddingBottom: 16,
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
              marginBottom: 34,
            }}
          >
            <T ctx={ctx} field="kicker" hl={p.accentText} />
          </div>
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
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
            justifyContent: "space-between",
            gap: 20,
            marginTop: 46,
          }}
        >
          {progressDots}
          {handle && (
            <span
              style={{
                background: p.surface,
                color: p.text,
                padding: "13px 26px",
                borderRadius: 999,
                border: `2px solid ${hexA(p.text, 0.1)}`,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {handle}
            </span>
          )}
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
            display: "flex",
            alignItems: "center",
            gap: 22,
            marginBottom: 30,
          }}
        >
          <div
            style={{
              width: square ? 96 : 112,
              height: square ? 96 : 112,
              borderRadius: 30,
              background: p.accent,
              color: p.accentText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: square ? 46 : 54,
              flexShrink: 0,
            }}
          >
            {page}
          </div>
          <div style={{ flex: 1, height: 4, background: hexA(p.text, 0.12), borderRadius: 99 }} />
        </div>
        <div
          style={{
            background: p.surface,
            borderRadius: 32,
            padding: square ? "38px 38px" : "46px 46px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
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
                marginBottom: 16,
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
        <div style={{ position: "relative", flexShrink: 0 }}>
          <ImageSlot
            ctx={ctx}
            style={{
              height: imgHeight(dims, square, 390, 490),
              borderRadius: 32,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 24,
              width: 72,
              height: 72,
              borderRadius: 20,
              background: p.accent,
              color: p.accentText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 32,
            }}
          >
            {page}
          </div>
        </div>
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
              square ? 62 : 72,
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
            borderRadius: 34,
            padding: square ? "44px 40px" : "54px 48px",
            borderTop: `8px solid ${p.accent}`,
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 150,
              lineHeight: 0.62,
              color: p.accent,
              height: 92,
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
                square ? 66 : 76,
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
              gap: 16,
              marginTop: 34,
            }}
          >
            <Check color={p.accentText} bg={p.accent} size={38} />
            <T
              ctx={ctx}
              field="quoteAuthor"
              hl={p.accent}
              placeholder="Who said it"
              style={{
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "0.06em",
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
            marginBottom: bullets.length > 4 ? 20 : 30,
          }}
        />
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: 23,
              top: 28,
              bottom: 28,
              width: 3,
              background: hexA(p.accent, 0.3),
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: bullets.length > 4 ? 8 : 14,
              position: "relative",
            }}
          >
            {bullets.map((b, i) => (
              <div
                key={i}
                style={{ display: "flex", alignItems: "center", gap: 18 }}
              >
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: i === 0 ? p.accent : p.surface,
                    color: i === 0 ? p.accentText : p.text,
                    border: `3px solid ${i === 0 ? p.accent : hexA(p.text, 0.14)}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: fonts.heading,
                    fontWeight: 800,
                    fontSize: 22,
                    flexShrink: 0,
                    zIndex: 1,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  style={{
                    flex: 1,
                    background: p.surface,
                    borderRadius: 16,
                    padding: bullets.length > 4 ? "10px 18px" : "14px 20px",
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
        }}
      >
        <div style={{ marginBottom: 30 }}>
          <Check color={p.accentText} bg={p.accent} size={square ? 92 : 108} />
        </div>
        {show(ctx, slide.kicker) && (
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Kicker"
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
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Call to action"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 86 : 100,
              58,
              28,
              1.35
            ),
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
            marginTop: 26,
            fontSize: square ? 30 : 34,
            lineHeight: 1.48,
            color: p.muted,
            maxWidth: 860,
          }}
        />
        {handle && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 38,
              background: p.accent,
              color: p.accentText,
              padding: "18px 34px",
              borderRadius: 18,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 34,
            }}
          >
            {handle}
          </div>
        )}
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
