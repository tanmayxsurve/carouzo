"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Copy, Plus, Trash2 } from "lucide-react";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import {
  LAYOUTS,
  getDimensions,
  type Deck,
  type SlideLayout,
} from "@/lib/deck";

const TW = 164;

export function SlideList({
  deck,
  selectedId,
  onSelect,
  onAdd,
  onDuplicate,
  onRemove,
  onMove,
}: {
  deck: Deck;
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: (layout: SlideLayout) => void;
  onDuplicate: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
}) {
  const { w, h } = getDimensions(deck.aspect);
  const th = Math.round((TW * h) / w);
  const [addOpen, setAddOpen] = useState(false);
  const addRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addOpen) return;
    const onClick = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) {
        setAddOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [addOpen]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
          Slides
        </span>
        <span className="text-[11px] font-medium text-neutral-400">
          {deck.slides.length}
        </span>
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-4 pb-4">
        <div className="flex flex-col gap-3">
          {deck.slides.map((s, i) => {
            const active = s.id === selectedId;
            return (
              <div key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelect(s.id)}
                  className={`group relative block w-full rounded-lg text-left outline-none transition ${
                    active
                      ? "ring-2 ring-[#0E1014] ring-offset-2 ring-offset-white"
                      : "ring-1 ring-black/10 hover:ring-black/30"
                  }`}
                  style={{ width: TW, height: th }}
                  aria-label={`Slide ${i + 1}`}
                >
                  <div
                    className="pointer-events-none overflow-hidden rounded-lg"
                    style={{ width: TW, height: th }}
                  >
                    <div
                      style={{
                        width: w,
                        height: h,
                        transform: `scale(${TW / w})`,
                        transformOrigin: "top left",
                      }}
                    >
                      <SlideCanvas
                        deck={deck}
                        slide={s}
                        index={i}
                        total={deck.slides.length}
                      />
                    </div>
                  </div>
                  <span
                    className={`absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active
                        ? "bg-[#0E1014] text-[#D7FF3F]"
                        : "bg-white/95 text-neutral-700 shadow ring-1 ring-black/10"
                    }`}
                  >
                    {i + 1}
                  </span>
                </button>

                {active && (
                  <div className="mt-2 flex items-center gap-1" style={{ width: TW }}>
                    <ActionBtn
                      title="Move up"
                      disabled={i === 0}
                      onClick={() => onMove(s.id, -1)}
                    >
                      <ChevronUp size={14} />
                    </ActionBtn>
                    <ActionBtn
                      title="Move down"
                      disabled={i === deck.slides.length - 1}
                      onClick={() => onMove(s.id, 1)}
                    >
                      <ChevronDown size={14} />
                    </ActionBtn>
                    <ActionBtn
                      title="Duplicate slide"
                      onClick={() => onDuplicate(s.id)}
                    >
                      <Copy size={13} />
                    </ActionBtn>
                    <ActionBtn
                      title="Delete slide"
                      disabled={deck.slides.length <= 1}
                      onClick={() => onRemove(s.id)}
                      danger
                    >
                      <Trash2 size={13} />
                    </ActionBtn>
                    <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-neutral-400">
                      {LAYOUTS.find((l) => l.id === s.layout)?.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        ref={addRef}
        className="relative border-t border-[#E7E5DF] p-3"
      >
        {addOpen && (
          <div className="absolute bottom-full left-3 right-3 z-20 mb-1 rounded-xl border border-black/10 bg-white p-1.5 shadow-xl">
            {LAYOUTS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  onAdd(l.id);
                  setAddOpen(false);
                }}
                className="flex w-full flex-col rounded-lg px-2.5 py-1.5 text-left hover:bg-neutral-100"
              >
                <span className="text-[12.5px] font-semibold text-neutral-900">
                  {l.label}
                </span>
                <span className="text-[11px] leading-tight text-neutral-500">
                  {l.hint}
                </span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setAddOpen((v) => !v)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0E1014] px-3 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#22262f]"
        >
          <Plus size={14} />
          Add slide
        </button>
      </div>
    </div>
  );
}

function ActionBtn({
  children,
  onClick,
  title,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E2DB] bg-white text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-35 ${
        danger ? "hover:border-red-200 hover:bg-red-50 hover:text-red-600" : ""
      }`}
    >
      {children}
    </button>
  );
}
