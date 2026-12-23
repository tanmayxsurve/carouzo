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

export function EditorialTemplate({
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

  const photoCover = slide.layout === "cover" && !!slide.image?.src;
  const tone = photoCover
    ? {
        text: "#FFFFFF",
        muted: "rgba(255,255,255,0.78)",
        rule: "rgba(255,255,255,0.3)",
      }
    : {
        text: p.text,
        muted: p.muted,
        rule: hexA(p.text, 0.16),
      };

  const backdrop = photoCover ? (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={slide.image!.src}
        alt={slide.image!.alt ?? ""}
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.5) 48%, rgba(0,0,0,0.82) 100%)",
        }}
      />
    </div>
  ) : undefined;

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: photoCover ? "flex-end" : "center",
          paddingTop: 18,
          paddingBottom: photoCover ? 8 : 18,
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
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: p.accent,
              marginBottom: 22,
            }}
          />
        )}
        <T
          ctx={ctx}
          field="headline"
          hl={p.accent}
          placeholder="Your hook headline"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 96 : 112,
              66,
              28,
              1.4
            ),
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: tone.text,
          }}
        />
        {!photoCover && (
          <div
            style={{
              width: 110,
              height: 4,
              background: p.accent,
              marginTop: 34,
            }}
          />
        )}
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            marginTop: 30,
            fontSize: square ? 32 : 36,
            lineHeight: 1.5,
            color: tone.muted,
            maxWidth: 860,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            marginTop: 42,
            paddingTop: 22,
            borderTop: `2px solid ${tone.rule}`,
          }}
        >
          {handle && (
            <span
              style={{
                fontSize: 27,
                fontWeight: 700,
                color: tone.text,
                letterSpacing: "0.02em",
              }}
            >
              {handle}
            </span>
          )}
          <span style={{ fontSize: 25, fontWeight: 600, color: tone.muted }}>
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
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 16,
            borderBottom: `2px solid ${hexA(p.text, 0.16)}`,
            marginBottom: 32,
          }}
        >
          {show(ctx, slide.kicker) ? (
            <T
              ctx={ctx}
              field="kicker"
              hl={p.accent}
              placeholder="Section label"
              style={{
                fontFamily: fonts.body,
                fontWeight: 700,
                fontSize: 23,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: p.accent,
              }}
            />
          ) : (
            <span />
          )}
          <span
            style={{
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: 26,
              color: p.muted,
            }}
          >
            {page} / {String(total).padStart(2, "0")}
          </span>
        </div>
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
              square ? 84 : 96,
              56,
              28,
              1.4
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
            marginTop: 34,
            fontSize: square ? 32 : 36,
            lineHeight: 1.6,
            color: p.muted,
            maxWidth: 880,
            paddingLeft: 30,
            borderLeft: `4px solid ${p.accent}`,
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
        <div
          style={{
            padding: 14,
            border: `2px solid ${hexA(p.text, 0.14)}`,
            borderRadius: 8,
            flexShrink: 0,
          }}
        >
          <ImageSlot
            ctx={ctx}
            style={{
              height: imgHeight(dims, square, 390, 490),
              borderRadius: 4,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            gap: 26,
            marginTop: 30,
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              width: 86,
              flexShrink: 0,
              paddingTop: 6,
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
                  fontWeight: 700,
                  fontSize: 20,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: p.accent,
                  lineHeight: 1.35,
                }}
              />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <T
              ctx={ctx}
              field="headline"
              hl={p.accent}
              placeholder="Caption headline"
              style={{
                fontFamily: fonts.heading,
                fontWeight: 700,
                fontSize: fitHeadline(
                  stripMarkers(slide.headline),
                  square ? 58 : 66,
                  42,
                  26,
                  1.25
                ),
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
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
                fontSize: square ? 27 : 30,
                lineHeight: 1.5,
                color: p.muted,
              }}
            />
          </div>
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
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 160,
            lineHeight: 0.6,
            color: p.accent,
            height: 98,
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
            fontStyle: "italic",
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 74 : 86,
              50,
              34,
              1.5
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
            paddingTop: 24,
            borderTop: `2px solid ${hexA(p.text, 0.16)}`,
          }}
        >
          <span
            style={{
              width: 44,
              height: 3,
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
              fontFamily: fonts.body,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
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
              fontWeight: 700,
              fontSize: 22,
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
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 68 : 78,
              46,
              26,
              1.3
            ),
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 22 : 32,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 22,
                padding: bullets.length > 4 ? "12px 0" : "17px 0",
                borderTop: `2px solid ${hexA(p.text, 0.14)}`,
              }}
            >
              <span
                style={{
                  fontFamily: fonts.heading,
                  fontWeight: 700,
                  fontSize: 24,
                  color: p.accent,
                  minWidth: 36,
                  lineHeight: 1.5,
                  flexShrink: 0,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                style={{
                  fontSize: bSize,
                  lineHeight: 1.4,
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
              fontWeight: 700,
              fontSize: 23,
              letterSpacing: "0.18em",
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
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 88 : 102,
              58,
              28,
              1.4
            ),
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 100,
            height: 4,
            background: p.accent,
            marginTop: 32,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            marginTop: 28,
            fontSize: square ? 31 : 35,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 860,
          }}
        />
        {handle && (
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 38,
              fontSize: 34,
              fontWeight: 700,
              fontFamily: fonts.heading,
              color: p.text,
              borderBottom: `3px solid ${p.accent}`,
              paddingBottom: 4,
            }}
          >
            {handle}
          </div>
        )}
      </div>
    );
  }

  return (
    <Shell ctx={ctx} template={template} backdrop={backdrop}>
      <TopBar
        ctx={ctx}
        color={photoCover ? "#FFFFFF" : undefined}
        muted={photoCover ? "rgba(255,255,255,0.78)" : undefined}
        dot={p.accent}
      />
      {content}
    </Shell>
  );
}
