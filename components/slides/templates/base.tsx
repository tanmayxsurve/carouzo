"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  BrandMark,
  hexA,
  tallScale,
  type SlideCtx,
} from "../shared";
import { getDimensions, type Palette } from "@/lib/deck";
import type { TemplateDef, TemplateMotif } from "@/lib/templates";

export function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

/** True when a field should render (has content, or is editable for placeholders). */
export function show(ctx: SlideCtx, value?: string): boolean {
  return Boolean(value?.trim() || ctx.editable);
}

export function imgHeight(
  dims: { w: number; h: number },
  square: boolean,
  squareBase: number,
  portraitBase: number
): number {
  return Math.round((square ? squareBase : portraitBase) * tallScale(dims));
}

/* -------------------------------------------------------------------------- */
/* Background motifs                                                          */
/* -------------------------------------------------------------------------- */

function MotifBg({
  motif,
  palette: p,
}: {
  motif: TemplateMotif;
  palette: Palette;
}) {
  const base: CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    overflow: "hidden",
  };

  if (motif === "grid") {
    return (
      <div
        style={{
          ...base,
          backgroundImage: `linear-gradient(${hexA(p.text, 0.055)} 1px, transparent 1px), linear-gradient(90deg, ${hexA(p.text, 0.055)} 1px, transparent 1px)`,
          backgroundSize: "76px 76px",
        }}
      />
    );
  }

  if (motif === "dots") {
    return (
      <div
        style={{
          ...base,
          backgroundImage: `radial-gradient(${hexA(p.accent, 0.22)} 2.5px, transparent 2.5px)`,
          backgroundSize: "42px 42px",
        }}
      />
    );
  }

  if (motif === "halftone") {
    return (
      <div
        style={{
          ...base,
          backgroundImage: `radial-gradient(${hexA(p.text, 0.09)} 2px, transparent 2px)`,
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(135deg, transparent 25%, black 100%)",
          WebkitMaskImage: "linear-gradient(135deg, transparent 25%, black 100%)",
        }}
      />
    );
  }

  if (motif === "rings") {
    return (
      <div style={base}>
        <div
          style={{
            position: "absolute",
            right: -150,
            top: -170,
            width: 520,
            height: 520,
            borderRadius: "50%",
            border: `4px solid ${hexA(p.accent, 0.16)}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -70,
            top: -90,
            width: 360,
            height: 360,
            borderRadius: "50%",
            border: `4px solid ${hexA(p.accent, 0.12)}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -180,
            bottom: -220,
            width: 460,
            height: 460,
            borderRadius: "50%",
            border: `4px solid ${hexA(p.text, 0.06)}`,
          }}
        />
      </div>
    );
  }

  if (motif === "stripes") {
    return (
      <div
        style={{
          ...base,
          backgroundImage: `repeating-linear-gradient(-45deg, ${hexA(p.accent, 0.07)} 0px, ${hexA(p.accent, 0.07)} 28px, transparent 28px, transparent 72px)`,
        }}
      />
    );
  }

  if (motif === "blocks") {
    return (
      <div style={base}>
        <div
          style={{
            position: "absolute",
            right: -90,
            top: -110,
            width: 360,
            height: 360,
            borderRadius: 72,
            background: hexA(p.accent, 0.12),
            transform: "rotate(14deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -120,
            bottom: -130,
            width: 320,
            height: 320,
            borderRadius: 64,
            background: hexA(p.surface, 0.8),
            transform: "rotate(-10deg)",
          }}
        />
      </div>
    );
  }

  if (motif === "glow") {
    return (
      <div style={base}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 86% 8%, ${hexA(p.accent, 0.24)} 0%, transparent 46%), radial-gradient(circle at 8% 92%, ${hexA(p.surface, 0.85)} 0%, transparent 52%)`,
          }}
        />
      </div>
    );
  }

  if (motif === "frame") {
    return (
      <div style={base}>
        <div
          style={{
            position: "absolute",
            inset: 34,
            border: `3px solid ${hexA(p.accent, 0.22)}`,
            borderRadius: 28,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 34,
            top: 34,
            width: 54,
            height: 54,
            background: p.accent,
            borderTopRightRadius: 26,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 34,
            bottom: 34,
            width: 54,
            height: 54,
            background: hexA(p.accent, 0.25),
            borderBottomLeftRadius: 26,
          }}
        />
      </div>
    );
  }

  if (motif === "lines") {
    return (
      <div
        style={{
          ...base,
          backgroundImage: `repeating-linear-gradient(0deg, ${hexA(p.text, 0.05)} 0px, ${hexA(p.text, 0.05)} 2px, transparent 2px, transparent 64px)`,
        }}
      />
    );
  }

  // "none" keeps a subtle corner glow so the canvas never feels flat.
  return (
    <div
      style={{
        ...base,
        background: `radial-gradient(circle at 88% 6%, ${hexA(p.surface, 0.85)} 0%, transparent 42%)`,
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Shared chrome                                                              */
/* -------------------------------------------------------------------------- */

export function TopBar({
  ctx,
  color,
  muted,
  dot,
  pill,
  style,
}: {
  ctx: SlideCtx;
  color?: string;
  muted?: string;
  dot?: string;
  pill?: boolean;
  style?: CSSProperties;
}) {
  const { palette: p, fonts, index, total } = ctx;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexShrink: 0,
        position: "relative",
        zIndex: 2,
        ...style,
      }}
    >
      <BrandMark
        ctx={ctx}
        color={color}
        dotColor={dot}
        style={{ fontWeight: 700, fontSize: 25, letterSpacing: "0.01em" }}
      />
      <span
        style={{
          fontFamily: fonts.body,
          fontSize: 23,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: muted ?? p.muted,
          ...(pill
            ? {
                background: hexA(p.surface, 0.72),
                padding: "9px 18px",
                borderRadius: 999,
                border: `2px solid ${hexA(p.text, 0.08)}`,
              }
            : {}),
        }}
      >
        {String(index + 1).padStart(2, "0")} /{" "}
        {String(total).padStart(2, "0")}
      </span>
    </div>
  );
}

export function Shell({
  ctx,
  template,
  backdrop,
  children,
  pad,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
  backdrop?: ReactNode;
  children: ReactNode;
  pad?: number;
}) {
  const { palette: p, fonts, deck } = ctx;
  const dims = getDimensions(deck.aspect);
  const P = pad ?? (dims.h <= 1080 ? 68 : 82);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: p.bg,
        color: p.text,
        fontFamily: fonts.body,
        overflow: "hidden",
      }}
    >
      <MotifBg motif={template.motif} palette={p} />
      {backdrop}
      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: P,
          boxSizing: "border-box",
          zIndex: 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Centered content block used by quote-style slides. */
export function CenterBlock({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        position: "relative",
        zIndex: 2,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** A simple decorative bar chart used by data templates. */
export function BarChart({
  palette: p,
  width = 260,
  height = 140,
  style,
}: {
  palette: Palette;
  width?: number;
  height?: number;
  style?: CSSProperties;
}) {
  const bars = [0.38, 0.58, 0.46, 0.78, 0.66, 0.95];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 12,
        width,
        height,
        ...style,
      }}
    >
      {bars.map((b, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: `${b * 100}%`,
            borderRadius: 10,
            background: i === bars.length - 1 ? p.accent : hexA(p.accent, 0.3),
          }}
        />
      ))}
    </div>
  );
}
