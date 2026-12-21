"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { LAYOUTS, getDimensions, type Deck, type Slide } from "@/lib/deck";
import type { EditableField } from "@/components/slides/shared";

export function CanvasStage({
  deck,
  slide,
  index,
  onCommit,
  onPrev,
  onNext,
}: {
  deck: Deck;
  slide: Slide;
  index: number;
  onCommit: (field: EditableField, value: string) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);
  const { w, h } = getDimensions(deck.aspect);
  const total = deck.slides.length;
  const layoutLabel = LAYOUTS.find((l) => l.id === slide.layout)?.label ?? "";

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const availW = Math.max(120, rect.width - 112);
      const availH = Math.max(120, rect.height - 120);
      const next = Math.min(availW / w, availH / h);
      setScale(Math.max(0.12, Math.min(1.2, next)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);

  return (
    <div
      ref={wrapRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 1px 1px, var(--app-stage-dot) 1px, transparent 0) 0 0 / 22px 22px, var(--app-stage)",
      }}
    >
      <div
        className="relative shrink-0 overflow-hidden rounded-[2px] shadow-[0_24px_60px_-20px_rgba(15,18,25,0.45),0_2px_8px_rgba(15,18,25,0.12)]"
        style={{ width: w * scale, height: h * scale }}
      >
        <div
          style={{
            width: w,
            height: h,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <SlideCanvas
            deck={deck}
            slide={slide}
            index={index}
            total={total}
            editable
            onCommit={onCommit}
          />
        </div>
      </div>

      {index > 0 && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous slide"
          className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-app-border bg-app-panel/90 text-app-muted shadow-sm backdrop-blur transition hover:bg-app-panel hover:text-app-text"
        >
          <ChevronLeft size={18} />
        </button>
      )}
      {index < total - 1 && (
        <button
          type="button"
          onClick={onNext}
          aria-label="Next slide"
          className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-app-border bg-app-panel/90 text-app-muted shadow-sm backdrop-blur transition hover:bg-app-panel hover:text-app-text"
        >
          <ChevronRight size={18} />
        </button>
      )}

      <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-app-border bg-app-panel/90 px-4 py-1.5 text-[12px] font-medium text-app-muted shadow-sm backdrop-blur">
        <span className="font-semibold text-app-text">
          {index + 1} / {total}
        </span>
        <span className="h-3 w-px bg-app-border" />
        <span>{layoutLabel}</span>
        <span className="hidden h-3 w-px bg-app-border sm:block" />
        <span className="hidden text-app-faint sm:block">
          Click any text to edit
        </span>
      </div>
    </div>
  );
}
