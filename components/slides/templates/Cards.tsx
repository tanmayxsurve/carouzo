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
} from "../shared";
import { getDimensions, stripMarkers } from "@/lib/deck";
import type { TemplateDef } from "@/lib/templates";
import { Shell, TopBar, displayHandle, imgHeight, show } from "./base";

export function CardsTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  const { slide, deck, palette: p, fonts, index, total } = ctx;
  const dims = getDimensions(deck.aspect);
  const square = dims.h <= 1080;
  const vScale = tallScale(dims);
  const handle = displayHandle(deck.brand.handle);

  const header = <TopBar ctx={ctx} pill />;
  const kicker = (align: "left" | "center" = "left", color = p.accent) =>
    show(ctx, slide.kicker) ? (
      <div
        style={{
          alignSelf: align === "center" ? "center" : "flex-start",
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          background: hexA(color, 0.12),
          color,
          padding: "10px 22px",
          borderRadius: 999,
          fontFamily: fonts.body,
          fontWeight: 800,
          fontSize: 23,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          marginBottom: 30,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 99,
            background: color,
            display: "inline-block",
          }}
        />
        <T ctx={ctx} field="kicker" hl={color} />
      </div>
    ) : null;

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 18,
          paddingBottom: 18,
        }}
      >
        {kicker()}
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
            marginTop: 34,
            fontSize: square ? 32 : 36,
            lineHeight: 1.48,
            color: p.muted,
            maxWidth: 860,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: Math.round(46 * vScale),
            flexWrap: "wrap",
          }}
        >
          {handle && (
            <span
              style={{
                background: p.surface,
                color: p.text,
                padding: "14px 28px",
                borderRadius: 999,
                border: `2px solid ${hexA(p.text, 0.1)}`,
                fontSize: 27,
                fontWeight: 700,
              }}
            >
              {handle}
            </span>
          )}
          <span style={{ fontSize: 27, fontWeight: 700, color: p.accent }}>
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
            padding: square ? "44px 44px" : "54px 52px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
            boxShadow: `0 30px 70px -45px ${hexA(p.accent, 0.55)}`,
          }}
        >
          <div
            style={{
              width: 58,
              height: 6,
              borderRadius: 99,
              background: p.accent,
              marginBottom: 28,
            }}
          />
          {show(ctx, slide.kicker) && (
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
                square ? 78 : 88,
                54,
                28,
                1.3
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
            placeholder="Explain it in a sentence or two"
            style={{
              marginTop: 30,
              fontSize: square ? 31 : 35,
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
            height: imgHeight(dims, square, 400, 500),
            borderRadius: 36,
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
              marginTop: 38,
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 23,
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
            marginTop: 14,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 62 : 70,
              44,
              26,
              1.25
            ),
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
            marginTop: 16,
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
            borderRadius: 40,
            padding: square ? "48px 44px" : "60px 54px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: 22,
              top: -20,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 240,
              lineHeight: 1,
              color: hexA(p.accent, 0.16),
              pointerEvents: "none",
            }}
          >
            &ldquo;
          </div>
          <div
            style={{
              width: 54,
              height: 6,
              borderRadius: 99,
              background: p.accent,
              marginBottom: 30,
            }}
          />
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="The quote"
            style={{
              position: "relative",
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 66 : 76,
                46,
                32,
                1.45
              ),
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: p.text,
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 40,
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
                fontSize: 27,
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
        ? 31
        : bullets.length === 4
          ? 28
          : 24
      : bullets.length <= 3
        ? 36
        : bullets.length === 4
          ? 31
          : bullets.length === 5
            ? 27
            : 23;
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
              fontSize: 23,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: p.accent,
              marginBottom: 14,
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
              square ? 66 : 76,
              46,
              26,
              1.25
            ),
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 24 : 32,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: bullets.length > 4 ? 10 : 16,
          }}
        >
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                background: p.surface,
                borderRadius: 20,
                padding: bullets.length > 4 ? "12px 20px" : "16px 22px",
                borderLeft: `7px solid ${p.accent}`,
              }}
            >
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  background: p.accent,
                  color: p.accentText,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 20,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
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
        <div
          style={{
            background: p.surface,
            borderRadius: 40,
            padding: square ? "48px 44px" : "60px 54px",
            border: `3px solid ${p.accent}`,
          }}
        >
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
                marginBottom: 20,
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
                square ? 78 : 90,
                54,
                28,
                1.3
              ),
              lineHeight: 1.05,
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
              marginTop: 26,
              fontSize: square ? 30 : 34,
              lineHeight: 1.45,
              color: p.muted,
            }}
          />
          {handle && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                marginTop: 34,
                background: p.accent,
                color: p.accentText,
                padding: "18px 34px",
                borderRadius: 999,
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: 32,
              }}
            >
              {handle}
              <span style={{ fontSize: 28 }}>→</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Shell ctx={ctx} template={template}>
      {header}
      {content}
      {slide.layout === "cover" && show(ctx, slide.kicker) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            marginTop: 18,
          }}
        >
          <BrandMark ctx={ctx} style={{ opacity: 0 }} />
          <span style={{ display: "none" }}>
            {String(index + 1)} {String(total)}
          </span>
        </div>
      )}
    </Shell>
  );
}
