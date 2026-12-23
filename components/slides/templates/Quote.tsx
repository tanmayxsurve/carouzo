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
import { CenterBlock, Shell, TopBar, displayHandle, imgHeight, show } from "./base";

export function QuoteTemplate({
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

  let content: React.ReactNode = null;

  if (slide.layout === "cover") {
    content = (
      <CenterBlock>
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: square ? 150 : 180,
            lineHeight: 0.55,
            color: p.accent,
            height: square ? 92 : 110,
            marginBottom: 18,
          }}
        >
          &ldquo;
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
          placeholder="Your bold opinion"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 88 : 102,
              58,
              26,
              1.45
            ),
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 72,
            height: 5,
            borderRadius: 99,
            background: p.accent,
            marginTop: 34,
            marginBottom: 28,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="A short promise (optional)"
          style={{
            fontSize: square ? 30 : 34,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 780,
          }}
        />
        {handle && (
          <div
            style={{
              marginTop: 38,
              padding: "13px 28px",
              borderRadius: 999,
              border: `2px solid ${hexA(p.text, 0.16)}`,
              fontSize: 26,
              fontWeight: 700,
              color: p.text,
            }}
          >
            {handle}
          </div>
        )}
      </CenterBlock>
    );
  } else if (slide.layout === "text") {
    content = (
      <CenterBlock>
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
          placeholder="Key idea"
          style={{
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 80 : 94,
              54,
              28,
              1.4
            ),
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 64,
            height: 5,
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
            marginTop: 28,
            fontSize: square ? 30 : 34,
            lineHeight: 1.52,
            color: p.muted,
            maxWidth: 780,
          }}
        />
      </CenterBlock>
    );
  } else if (slide.layout === "image") {
    content = (
      <CenterBlock>
        <ImageSlot
          ctx={ctx}
          style={{
            width: "100%",
            height: imgHeight(dims, square, 380, 480),
            borderRadius: 34,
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
            fontWeight: 700,
            fontSize: fitHeadline(
              stripMarkers(slide.headline),
              square ? 60 : 70,
              44,
              26,
              1.3
            ),
            lineHeight: 1.1,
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
            fontSize: square ? 28 : 31,
            lineHeight: 1.48,
            color: p.muted,
            maxWidth: 760,
          }}
        />
      </CenterBlock>
    );
  } else if (slide.layout === "quote") {
    content = (
      <CenterBlock>
        <div
          style={{
            fontFamily: fonts.heading,
            fontWeight: 800,
            fontSize: square ? 190 : 230,
            lineHeight: 0.55,
            color: p.accent,
            height: square ? 112 : 138,
            marginBottom: 12,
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
              32,
              1.5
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
            justifyContent: "center",
            gap: 18,
            marginTop: 42,
          }}
        >
          <span
            style={{
              width: 40,
              height: 4,
              borderRadius: 99,
              background: p.accent,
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
          <span
            style={{
              width: 40,
              height: 4,
              borderRadius: 99,
              background: p.accent,
            }}
          />
        </div>
      </CenterBlock>
    );
  } else if (slide.layout === "list") {
    const bullets = slide.bullets ?? [];
    const bSize = square
      ? bullets.length <= 3
        ? 29
        : bullets.length === 4
          ? 26
          : 22
      : bullets.length <= 3
        ? 34
        : bullets.length === 4
          ? 29
          : bullets.length === 5
            ? 25
            : 21;
    content = (
      <CenterBlock>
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
              square ? 66 : 76,
              46,
              26,
              1.3
            ),
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: p.text,
            marginBottom: bullets.length > 4 ? 20 : 28,
          }}
        />
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: bullets.length > 4 ? 8 : 12,
            textAlign: "left",
          }}
        >
          {bullets.map((b, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 16,
                background: hexA(p.surface, 0.7),
                borderRadius: 16,
                padding: bullets.length > 4 ? "10px 18px" : "14px 20px",
                border: `2px solid ${hexA(p.text, 0.07)}`,
              }}
            >
              <span
                style={{
                  color: p.accent,
                  fontFamily: fonts.heading,
                  fontWeight: 800,
                  fontSize: bSize + 4,
                  lineHeight: 1.2,
                  flexShrink: 0,
                }}
              >
                &ldquo;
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
      </CenterBlock>
    );
  } else {
    content = (
      <CenterBlock>
        {show(ctx, slide.kicker) && (
          <T
            ctx={ctx}
            field="kicker"
            hl={p.accent}
            placeholder="Kicker"
            style={{
              fontFamily: fonts.body,
              fontWeight: 800,
              fontSize: 22,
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
              26,
              1.45
            ),
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: p.text,
          }}
        />
        <div
          style={{
            width: 72,
            height: 5,
            borderRadius: 99,
            background: p.accent,
            marginTop: 32,
            marginBottom: 28,
          }}
        />
        <T
          ctx={ctx}
          field="body"
          hl={p.accent}
          placeholder="Tell people what to do next (optional)"
          style={{
            fontSize: square ? 30 : 34,
            lineHeight: 1.5,
            color: p.muted,
            maxWidth: 780,
          }}
        />
        {handle && (
          <div
            style={{
              marginTop: 36,
              background: p.accent,
              color: p.accentText,
              padding: "16px 32px",
              borderRadius: 999,
              fontFamily: fonts.heading,
              fontWeight: 800,
              fontSize: 30,
            }}
          >
            {handle}
          </div>
        )}
      </CenterBlock>
    );
  }

  return (
    <Shell ctx={ctx} template={template}>
      <TopBar ctx={ctx} />
      {content}
    </Shell>
  );
}
