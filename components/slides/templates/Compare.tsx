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

function badgeFor(id: string): string {
  if (id === "versus") return "VS";
  if (id === "myth-fact") return "✓";
  if (id === "before-after") return "→";
  return "!";
}

export function CompareTemplate({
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
  const badge = badgeFor(template.id);

  const backdrop = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          flex: 1,
          background: hexA(p.accent, 0.09),
          borderRight: `2px dashed ${hexA(p.text, 0.1)}`,
        }}
      />
      <div style={{ flex: 1, background: hexA(p.surface, 0.35) }} />
    </div>
  );

  const badgeEl = (size = 108) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: p.accent,
        color: p.accentText,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fonts.heading,
        fontWeight: 800,
        fontSize: size * 0.4,
        letterSpacing: "-0.02em",
        flexShrink: 0,
        boxShadow: `0 18px 44px -22px ${hexA(p.accent, 0.8)}`,
      }}
    >
      {badge}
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 34,
          }}
        >
          {badgeEl(square ? 88 : 104)}
          {show(ctx, slide.kicker) && (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accent}
              placeholder="Kicker"
              style={{
                fontFamily: fonts.body,
                fontWeight: 800,
                fontSize: 25,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: p.accent,
              }}
            />
          )}
        </div>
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
            gap: 18,
            marginTop: 44,
          }}
        >
          {handle && (
            <span
              style={{
                background: p.text,
                color: p.bg,
                padding: "14px 28px",
                borderRadius: 14,
                fontSize: 27,
                fontWeight: 700,
              }}
            >
              {handle}
            </span>
          )}
          <span style={{ fontSize: 26, fontWeight: 700, color: p.accent }}>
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
          gap: 18,
        }}
      >
        <div
          style={{
            background: p.accent,
            color: p.accentText,
            borderRadius: 32,
            padding: square ? "34px 34px" : "42px 42px",
          }}
        >
          {show(ctx, slide.kicker) && (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accentText}
              placeholder="Section label"
              style={{
                fontFamily: fonts.body,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: p.accentText,
                marginBottom: 16,
                opacity: 0.85,
              }}
            />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accentText}
            placeholder="Key idea"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 70 : 80,
                48,
                26,
                1.3
              ),
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: p.accentText,
            }}
          />
        </div>
        {show(ctx, slide.body) && (
          <div
            style={{
              background: p.surface,
              borderRadius: 32,
              padding: square ? "30px 34px" : "38px 42px",
              border: `2px solid ${hexA(p.text, 0.08)}`,
            }}
          >
            <T
              ctx={ctx}
              field="body"
              hl={p.accent}
              placeholder="Explain it in a sentence or two"
              style={{
                fontSize: square ? 29 : 33,
                lineHeight: 1.5,
                color: p.text,
              }}
            />
          </div>
        )}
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
            height: imgHeight(dims, square, 390, 490),
            borderRadius: 32,
            flexShrink: 0,
            border: `3px solid ${p.accent}`,
          }}
        />
        <div
          style={{
            marginTop: -26,
            marginLeft: 26,
            marginRight: 26,
            background: p.surface,
            borderRadius: 26,
            padding: "24px 28px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
            position: "relative",
          }}
        >
          {show(ctx, slide.kicker) && (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accent}
              placeholder="Label"
              style={{
                fontFamily: fonts.body,
                fontWeight: 800,
                fontSize: 21,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: p.accent,
                marginBottom: 8,
              }}
            />
          )}
          <T
            ctx={ctx}
            field="headline"
            hl={p.accent}
            placeholder="Caption headline"
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: fitHeadline(
                stripMarkers(slide.headline),
                square ? 54 : 62,
                40,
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
              marginTop: 10,
              fontSize: square ? 26 : 29,
              lineHeight: 1.42,
              color: p.muted,
            }}
          />
        </div>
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
            borderLeft: `12px solid ${p.accent}`,
            paddingLeft: 34,
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 170,
              lineHeight: 0.65,
              color: p.accent,
              height: 108,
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
                square ? 72 : 84,
                50,
                34,
                1.5
              ),
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: p.text,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 40,
            marginLeft: 46,
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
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
              fontSize: 27,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: p.muted,
            }}
          />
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
              square ? 68 : 78,
              46,
              26,
              1.25
            ),
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 22 : 32,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: bullets.length > 4 ? 10 : 14,
          }}
        >
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "stretch",
                borderRadius: 18,
                overflow: "hidden",
                border: `2px solid ${hexA(p.text, 0.08)}`,
                background: p.surface,
              }}
            >
              <span
                style={{
                  width: 62,
                  background: i % 2 === 0 ? p.accent : p.text,
                  color: i % 2 === 0 ? p.accentText : p.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 24,
                  flexShrink: 0,
                }}
              >
                {i % 2 === 0 ? "→" : "✓"}
              </span>
              <span
                style={{
                  padding: bullets.length > 4 ? "12px 18px" : "16px 20px",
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
            background: p.accent,
            color: p.accentText,
            borderRadius: 40,
            padding: square ? "48px 42px" : "58px 52px",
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
                fontSize: 23,
                letterSpacing: "0.14em",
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
                square ? 78 : 90,
                54,
                28,
                1.3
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
              marginTop: 24,
              fontSize: square ? 29 : 33,
              lineHeight: 1.46,
              color: p.accentText,
              opacity: 0.86,
            }}
          />
          {handle && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                marginTop: 34,
                background: p.accentText,
                color: p.accent,
                padding: "16px 30px",
                borderRadius: 16,
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: 30,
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
    <Shell ctx={ctx} template={template} backdrop={backdrop}>
      <TopBar ctx={ctx} pill />
      {content}
    </Shell>
  );
}
