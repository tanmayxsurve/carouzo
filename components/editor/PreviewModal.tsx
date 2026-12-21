"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { getDimensions, type Deck } from "@/lib/deck";

export function PreviewModal({
  deck,
  index,
  onIndex,
  onClose,
}: {
  deck: Deck;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { w, h } = getDimensions(deck.aspect);
  const [scale, setScale] = useState(0.5);
  const total = deck.slides.length;
  const slide = deck.slides[Math.min(index, total - 1)];

  useEffect(() => {
    const measure = () => {
      const availW = window.innerWidth - 96;
      const availH = window.innerHeight - 150;
      setScale(Math.max(0.15, Math.min(availW / w, availH / h)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [w, h]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex(Math.min(total - 1, index + 1));
      if (e.key === "ArrowLeft") onIndex(Math.max(0, index - 1));
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, total, onIndex, onClose]);

  if (!slide) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#08090b]/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Carousel preview"
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-5 text-white">
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-semibold">{deck.title}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-white/80">
            {index + 1} / {total}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          aria-label="Close preview"
        >
          <X size={17} />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-12">
        <button
          type="button"
          onClick={() => onIndex(Math.max(0, index - 1))}
          disabled={index === 0}
          aria-label="Previous slide"
          className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-25"
        >
          <ChevronLeft size={20} />
        </button>

        <div
          className="overflow-hidden rounded-[3px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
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
            <SlideCanvas deck={deck} slide={slide} index={index} total={total} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onIndex(Math.min(total - 1, index + 1))}
          disabled={index === total - 1}
          aria-label="Next slide"
          className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-25"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex h-16 shrink-0 items-center justify-center gap-1.5">
        {deck.slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => onIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-7 bg-[#D7FF3F]" : "w-1.5 bg-white/25 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
