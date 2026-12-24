"use client";

import type { CSSProperties } from "react";
import { getDimensions, getFonts, getTextScale, type Deck, type Slide } from "@/lib/deck";
import { getTemplate } from "@/lib/templates";
import type { EditableField, SlideCtx } from "./shared";
import { CarouselTemplate } from "./templates/CarouselTemplate";
import { ExportWatermark } from "./Watermark";

export function SlideCanvas({
  deck,
  slide,
  index,
  total,
  editable,
  onCommit,
  watermark,
}: {
  deck: Deck;
  slide: Slide;
  index: number;
  total: number;
  editable?: boolean;
  onCommit?: (field: EditableField, value: string) => void;
  watermark?: boolean;
}) {
  const { w, h } = getDimensions(deck.aspect);
  const fonts = getFonts(deck.fontPairId);
  const template = getTemplate(deck.templateId);
  const textScale = getTextScale(deck.textSize);
  const textAlign = deck.textAlign ?? "left";
  const ctx: SlideCtx = {
    slide,
    deck,
    palette: deck.palette,
    fonts,
    index,
    total,
    editable,
    onCommit,
  };

  return (
    <div
      style={{
        width: w,
        height: h,
        position: "relative",
        overflow: "hidden",
        background: deck.palette.bg,
        color: deck.palette.text,
        fontFamily: fonts.body,
        userSelect: editable ? "text" : "none",
        WebkitFontSmoothing: "antialiased",
        "--slide-fs": String(textScale),
        textAlign,
      } as CSSProperties}
    >
      <CarouselTemplate ctx={ctx} template={template} />
      {watermark && <ExportWatermark />}
    </div>
  );
}
