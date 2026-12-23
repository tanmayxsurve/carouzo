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

export function NumberedTemplate({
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

  const kicker = (color = p.accent) =>
    show(ctx, slide.kicker) ? (
      <T
        ctx={ctx}
        field="kicker"
        hl={color}
        placeholder="Section label"
        style={{
          fontFamily: fonts.body,
          fontWeight: 800,
          fontSize: 23,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color,
          marginBottom: 18,
        }}
      />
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
          position: "relative",
          paddingTop: 12,
          paddingBottom: 12,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -10,
            top: 8,
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: square ? 180 : 220,
            lineHeight: 0.9,
            letterSpacing: "-0.06em",
            color: hexA(p.accent, 0.16),
            pointerEvents: "none",
          }}
        >
          {page}
        </div>
        {kicker()}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            position: "relative",
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 98 : 116,
              66,
              28,
              1.4
            ),
            lineHeight: 1.0,
            letterSpacing: "-0.035em",
            color: p.text,
            maxWidth: 900,
          }}
        />
        <div
          style={{
            width: 90,
            height: 5,
            borderRadius: 99,
            background: p.accent,
            marginTop: 34,
            marginBottom: 30,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 840,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginTop: 44,
          }}
        >
          {handle && (
            <span
              style={{
                fontSize: 27,
                fontWeight: 700,
                color: p.text,
                borderBottom: `3px solid ${p.accent}`,
                paddingBottom: 4,
              }}
            >
              {handle}
            </span>
          )}
          <span style={{ fontSize: 26, fontWeight: 600, color: p.muted }}>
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
            display: "flex",
            alignItems: "baseline",
            gap: 22,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: square ? 86 : 104,
              lineHeight: 0.9,
              color: p.accent,
              letterSpacing: "-0.05em",
            }}
          >
            {page}
          </span>
          <span
            style={{
              flex: 1,
              height: 3,
              background: hexA(p.text, 0.14),
              borderRadius: 99,
            }}
          />
        </div>
        {kicker()}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 82 : 94,
              56,
              28,
              1.35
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
          placeholder="Explain it in a sentence or two"
          style={{
            marginTop: 32,
            fontSize: square ? 32 : 36,
            lineHeight: 1.52,
            color: p.muted,
            maxWidth: 880,
            paddingLeft: 28,
            borderLeft: `5px solid ${p.accent}`,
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
        <div style={{ position: "relative", flexShrink: 0 }}>
          <ImageSlot
            ctx={ctx}
            style={{
              height: imgHeight(dims, square, 400, 500),
              borderRadius: 28,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 24,
              background: p.accent,
              color: p.accentText,
              borderRadius: 16,
              padding: "12px 20px",
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: "-0.02em",
            }}
          >
            {page}
          </div>
        </div>
        {kicker()}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Caption headline"
          style={{
            marginTop: 28,
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 64 : 74,
              46,
              26,
              1.25
            ),
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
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
            fontSize: 190,
            lineHeight: 0.62,
            color: p.accent,
            height: 120,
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
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 76 : 88,
              50,
              34,
              1.5
            ),
            lineHeight: 1.12,
            letterSpacing: "-0.025em",
            color: p.text,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginTop: 44,
            paddingTop: 26,
            borderTop: `2px solid ${hexA(p.text, 0.14)}`,
          }}
        >
          <span
            style={{
              width: 42,
              height: 4,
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
        ? 32
        : bullets.length === 4
          ? 29
          : 25
      : bullets.length <= 3
        ? 37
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
        {kicker()}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="List headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 70 : 80,
              48,
              26,
              1.25
            ),
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 24 : 34,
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
                padding: bullets.length > 4 ? "13px 0" : "18px 0",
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
                  minWidth: 58,
                  lineHeight: 1.3,
                  flexShrink: 0,
                  letterSpacing: "-0.02em",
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
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: square ? 120 : 150,
            lineHeight: 0.9,
            color: p.accent,
            marginBottom: 22,
          }}
        >
          →
        </div>
        {kicker()}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Call to action"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 86 : 102,
              58,
              28,
              1.35
            ),
            lineHeight: 1.02,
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
            marginTop: 30,
            fontSize: square ? 31 : 35,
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
              paddingBottom: 6,
              borderBottom: `4px solid ${p.accent}`,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 38,
              color: p.text,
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
      <TopBar ctx={ctx} />
      {content}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
          marginTop: 16,
        }}
      >
        <span
          style={{
            fontFamily: fonts.body,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: p.muted,
            textTransform: "uppercase",
          }}
        >
          {page} / {String(total).padStart(2, "0")}
        </span>
        <span
          style={{
            width: 44,
            height: 4,
            background: p.accent,
            borderRadius: 99,
          }}
        />
      </div>
    </Shell>
  );
}
