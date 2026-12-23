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

export function BoldTemplate({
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

  const pillKicker = (
    <div
      style={{
        alignSelf: "flex-start",
        background: p.accent,
        color: p.accentText,
        padding: "12px 28px",
        borderRadius: 999,
        fontFamily: fonts.body,
        fontWeight: 800,
        fontSize: 24,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        marginBottom: 36,
      }}
    >
      <T ctx={ctx} field="kicker" hl={p.accentText} placeholder="Kicker" />
    </div>
  );

  const lineKicker = show(ctx, slide.kicker) ? (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        marginBottom: 26,
      }}
    >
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
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: p.muted,
        }}
      />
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
        {show(ctx, slide.kicker) && pillKicker}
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
              square ? 100 : 118,
              68,
              30,
              1.35
            ),
            lineHeight: 1.02,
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
            marginTop: 38,
            fontSize: square ? 33 : 37,
            lineHeight: 1.46,
            color: p.muted,
            maxWidth: 880,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 48,
          }}
        >
          {handle && (
            <span
              style={{
                background: p.accent,
                color: p.accentText,
                padding: "16px 32px",
                borderRadius: 22,
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: 30,
              }}
            >
              {handle}
            </span>
          )}
          <span style={{ fontSize: 27, fontWeight: 700, color: p.muted }}>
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
        {lineKicker}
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
              square ? 90 : 102,
              60,
              28,
              1.3
            ),
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 120,
            height: 7,
            borderRadius: 99,
            background: p.accent,
            marginTop: 32,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Explain it in a sentence or two"
          style={{
            marginTop: 30,
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: p.muted,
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
        }}
      >
        <ImageSlot
          ctx={ctx}
          style={{
            height: imgHeight(dims, square, 410, 520),
            borderRadius: 38,
            flexShrink: 0,
            border: `3px solid ${hexA(p.text, 0.1)}`,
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
              letterSpacing: "0.16em",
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
              square ? 64 : 74,
              46,
              26,
              1.25
            ),
            lineHeight: 1.06,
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
            fontSize: square ? 29 : 32,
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
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: 220,
            lineHeight: 0.7,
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
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 80 : 92,
              54,
              34,
              1.5
            ),
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginTop: 46,
          }}
        >
          <span
            style={{
              width: 54,
              height: 5,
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
              fontSize: 28,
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
        ? 33
        : bullets.length === 4
          ? 29
          : 25
      : bullets.length <= 3
        ? 38
        : bullets.length === 4
          ? 33
          : bullets.length === 5
            ? 29
            : 25;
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
              letterSpacing: "0.16em",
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
              square ? 72 : 82,
              48,
              26,
              1.25
            ),
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 24 : 36,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: bullets.length > 4 ? 10 : 18 }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
                paddingBottom: bullets.length > 4 ? 10 : 18,
                borderBottom:
                  i === bullets.length - 1
                    ? "none"
                    : `2px solid ${hexA(p.text, 0.1)}`,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: bSize - 2,
                  color: p.accent,
                  minWidth: 60,
                  lineHeight: 1.3,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontSize: bSize,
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
              fontSize: 24,
              letterSpacing: "0.16em",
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
              square ? 96 : 112,
              64,
              28,
              1.35
            ),
            lineHeight: 1.02,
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
            marginTop: 30,
            fontSize: square ? 32 : 36,
            lineHeight: 1.46,
            color: p.muted,
            maxWidth: 880,
          }}
        />
        {handle && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 46,
              background: p.accent,
              color: p.accentText,
              padding: "24px 44px",
              borderRadius: 28,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 42,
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
