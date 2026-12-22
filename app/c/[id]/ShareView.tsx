"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { getDimensions, type Deck } from "@/lib/deck";

/** Scales a 1080px-wide slide to the available container width. */
function ScaledSlide({ deck, index }: { deck: Deck; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const { w, h } = getDimensions(deck.aspect);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / w);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  const slide = deck.slides[index];
  if (!slide) return null;

  return (
    <div
      ref={ref}
      className="w-full"
      style={{ height: scale ? Math.round(scale * h) : undefined }}
    >
      {scale > 0 && (
        <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <SlideCanvas deck={deck} slide={slide} index={index} total={deck.slides.length} />
        </div>
      )}
    </div>
  );
}

export function ShareView({ deck }: { deck: Deck }) {
  const brand = deck.brand ?? { name: "", handle: "" };
  const logo = brand.logo && deck.is_public ? brand.logo : null;

  return (
    <div className="min-h-screen bg-app-bg">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-app-border bg-app-panel/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
          <Link href="/" className="text-app-text">
            <Logo size={26} />
          </Link>
          <Link
            href="/editor/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D7FF3F] px-3 py-1.5 text-[12.5px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
          >
            Make yours <ArrowRight size={13} />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-3 pb-24 pt-4">
        {/* Creator card */}
        <div className="flex items-center gap-3 rounded-2xl border border-app-border bg-app-panel px-4 py-3">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt={`${brand.name} logo`}
              className="h-10 w-10 rounded-xl object-cover bg-app-soft"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-app-ink font-display text-[15px] font-extrabold text-app-ink-fg">
              {(brand.name || "C")[0].toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold text-app-text">
              {brand.name || "Carouzo creator"}
            </p>
            {brand.handle && (
              <p className="truncate text-[12px] text-app-muted">{brand.handle}</p>
            )}
          </div>
        </div>

        <h1 className="mt-5 px-1 font-display text-[22px] font-extrabold leading-tight text-app-text">
          {deck.title}
        </h1>

        {/* Slides */}
        <div className="mt-5 space-y-5">
          {deck.slides.map((s, i) => (
            <ScaledSlide key={s.id} deck={deck} index={i} />
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 rounded-3xl border border-[#D7FF3F]/50 bg-app-panel p-6 text-center">
          <p className="font-display text-lg font-extrabold text-app-text">
            Like this? You can make one too.
          </p>
          <p className="mt-1 text-[13px] text-app-muted">
            Carouzo turns an idea into a designed carousel in seconds.
          </p>
          <Link
            href="/editor/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#D7FF3F] px-5 py-2.5 text-[13.5px] font-bold text-[#0E1014] transition hover:bg-[#E4FF7A]"
          >
            Create your free carousel <ArrowRight size={14} />
          </Link>
        </div>

        <footer className="mt-10 text-center text-[11.5px] text-app-faint">
          Made with{" "}
          <Link href="/" className="font-semibold text-app-muted hover:text-app-text">
            Carouzo
          </Link>{" "}
          — AI carousel maker for Instagram &amp; LinkedIn
        </footer>
      </main>
    </div>
  );
}