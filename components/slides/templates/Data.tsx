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
import { BarChart, Shell, TopBar, displayHandle, imgHeight, show } from "./base";

export function DataTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  const { slide, deck, palette: p, fonts, index } = ctx;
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
          fontSize: 22,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color,
          marginBottom: 16,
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
              padding: "11px 24px",
              borderRadius: 12,
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 23,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 30,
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
              square ? 90 : 106,
              62,
              28,
              1.35
            ),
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
            marginTop: 30,
            fontSize: square ? 31 : 35,
            lineHeight: 1.48,
            color: p.muted,
            maxWidth: 860,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 24,
            marginTop: 42,
          }}
        >
          {handle ? (
            <span
              style={{
                background: p.surface,
                color: p.text,
                padding: "14px 28px",
                borderRadius: 16,
                border: `2px solid ${hexA(p.text, 0.1)}`,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {handle}
            </span>
          ) : (
            <span />
          )}
          <BarChart
            palette={p}
            width={square ? 210 : 250}
            height={square ? 96 : 120}
          />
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
            gap: 16,
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: square ? 74 : 88,
              lineHeight: 0.9,
              color: p.accent,
              letterSpacing: "-0.04em",
            }}
          >
            {page}
          </span>
          <div
            style={{
              flex: 1,
              height: 4,
              background: hexA(p.text, 0.12),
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
            fontWeight: 800,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 78 : 90,
              54,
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
            marginTop: 28,
            fontSize: square ? 30 : 34,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 880,
          }}
        />
        <div
          style={{
            marginTop: 34,
            padding: "20px 24px",
            borderRadius: 24,
            background: p.surface,
            border: `2px solid ${hexA(p.text, 0.08)}`,
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <BarChart
            palette={p}
            width={square ? 190 : 230}
            height={square ? 70 : 88}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                height: 12,
                borderRadius: 99,
                background: hexA(p.accent, 0.25),
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "72%",
                  height: "100%",
                  background: p.accent,
                  borderRadius: 99,
                }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                height: 12,
                borderRadius: 99,
                background: hexA(p.text, 0.1),
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "46%",
                  height: "100%",
                  background: hexA(p.text, 0.3),
                  borderRadius: 99,
                }}
              />
            </div>
          </div>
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
              borderRadius: 30,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 22,
              bottom: 22,
              background: p.bg,
              color: p.text,
              borderRadius: 18,
              padding: "14px 22px",
              border: `2px solid ${p.accent}`,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span
              style={{
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: 38,
                lineHeight: 1,
                color: p.accent,
              }}
            >
              ↑
            </span>
            <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 34 }}>
              {[0.4, 0.65, 0.9].map((h, i) => (
                <span
                  key={i}
                  style={{
                    width: 8,
                    height: `${h * 100}%`,
                    borderRadius: 4,
                    background: i === 2 ? p.accent : hexA(p.accent, 0.4),
                  }}
                />
              ))}
            </div>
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
            borderRadius: 36,
            padding: square ? "44px 40px" : "54px 48px",
            border: `2px solid ${hexA(p.text, 0.08)}`,
          }}
        >
          <div
            style={{
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 170,
              lineHeight: 0.62,
              color: p.accent,
              height: 104,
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
              marginTop: 34,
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
        {kicker()}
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
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 20 : 28,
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
                gap: 18,
                background: p.surface,
                borderRadius: 18,
                padding: bullets.length > 4 ? "10px 18px" : "14px 20px",
                border: `2px solid ${hexA(p.text, 0.07)}`,
              }}
            >
              <span
                style={{
                  minWidth: 50,
                  height: 44,
                  borderRadius: 12,
                  background: i === 0 ? p.accent : hexA(p.accent, 0.14),
                  color: i === 0 ? p.accentText : p.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: 23,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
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
        {kicker()}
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
              square ? 84 : 98,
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
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 22,
            marginTop: 38,
          }}
        >
          {handle ? (
            <span
              style={{
                background: p.accent,
                color: p.accentText,
                padding: "16px 32px",
                borderRadius: 18,
                fontFamily: fonts.heading,
                fontWeight: 800,
                fontSize: 32,
              }}
            >
              {handle}
            </span>
          ) : (
            <span />
          )}
          <BarChart
            palette={p}
            width={square ? 170 : 210}
            height={square ? 84 : 104}
          />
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
