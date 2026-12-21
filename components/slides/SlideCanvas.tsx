"use client";

import { getDimensions, getFonts, type Deck, type Slide } from "@/lib/deck";
import type { EditableField, SlideCtx } from "./shared";
import { AuroraTemplate } from "./templates/Aurora";
import { BoldTemplate } from "./templates/Bold";
import { BrutalistTemplate } from "./templates/Brutalist";
import { EditorialTemplate } from "./templates/Editorial";
import { ListicleTemplate } from "./templates/Listicle";
import { MinimalTemplate } from "./templates/Minimal";
import { OverlayTemplate } from "./templates/Overlay";

export function SlideCanvas({
  deck,
  slide,
  index,
  total,
  editable,
  onCommit,
}: {
  deck: Deck;
  slide: Slide;
  index: number;
  total: number;
  editable?: boolean;
  onCommit?: (field: EditableField, value: string) => void;
}) {
  const { w, h } = getDimensions(deck.aspect);
  const fonts = getFonts(deck.fontPairId);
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

  let template: React.ReactNode = null;
  switch (deck.templateId) {
    case "editorial":
      template = <EditorialTemplate ctx={ctx} />;
      break;
    case "listicle":
      template = <ListicleTemplate ctx={ctx} />;
      break;
    case "minimal":
      template = <MinimalTemplate ctx={ctx} />;
      break;
    case "aurora":
      template = <AuroraTemplate ctx={ctx} />;
      break;
    case "brutalist":
      template = <BrutalistTemplate ctx={ctx} />;
      break;
    case "overlay":
      template = <OverlayTemplate ctx={ctx} />;
      break;
    case "bold":
    default:
      template = <BoldTemplate ctx={ctx} />;
      break;
  }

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
      }}
    >
      {template}
    </div>
  );
}
