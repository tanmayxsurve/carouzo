"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  BrandMark,
  T,
  type SlideCtx,
} from "../shared";
import { getDimensions, type Palette } from "@/lib/deck";
import type { TemplateDef } from "@/lib/templates";

export type DesignProps = {
  ctx: SlideCtx;
  template: TemplateDef;
};

export function displayHandle(handle: string): string {
  const h = handle.trim();
  if (!h) return "";
  return h.startsWith("@") ? h : `@${h}`;
}

export function show(ctx: SlideCtx, value?: string): boolean {
  return Boolean(value?.trim() || ctx.editable);
}

export function imgHeight(
  dims: { w: number; h: number },
  square: boolean,
  squareBase: number,
  portraitBase: number
): number {
  return Math.round((square ? squareBase : portraitBase) * (dims.h > 1350 ? dims.h / 1350 : 1));
}

export function pageLabel(ctx: SlideCtx): string {
  return `${String(ctx.index + 1).padStart(2, "0")} / ${String(ctx.total).padStart(2, "0")}`;
}

export function Stage({
  ctx,
  pad,
  bg,
  decor,
  children,
  style,
}: {
  ctx: SlideCtx;
  pad?: number;
  bg?: string;
  decor?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const dims = getDimensions(ctx.deck.aspect);
  const P = pad ?? (dims.h <= 1080 ? 64 : 78);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: bg ?? ctx.palette.bg,
        color: ctx.palette.text,
        fontFamily: ctx.fonts.body,
        overflow: "hidden",
      }}
    >
      {decor}
      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: P,
          boxSizing: "border-box",
          zIndex: 1,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function Brand({
  ctx,
  color,
  dot,
  size = 25,
  style,
}: {
  ctx: SlideCtx;
  color?: string;
  dot?: string;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <BrandMark
      ctx={ctx}
      color={color}
      dotColor={dot}
      style={{
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.01em",
        ...style,
      }}
    />
  );
}

export function Page({
  ctx,
  color,
  style,
  children,
}: {
  ctx: SlideCtx;
  color?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <span
      style={{
        fontFamily: ctx.fonts.body,
        fontSize: 23,
        fontWeight: 700,
        letterSpacing: "0.1em",
        color: color ?? ctx.palette.muted,
        ...style,
      }}
    >
      {children ?? pageLabel(ctx)}
    </span>
  );
}

export function CheckIcon({
  size = 24,
  color = "currentColor",
  stroke = 3.2,
}: {
  size?: number;
  color?: string;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function XIcon({
  size = 24,
  color = "currentColor",
  stroke = 3.2,
}: {
  size?: number;
  color?: string;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function ArrowIcon({
  size = 28,
  color = "currentColor",
  stroke = 2.8,
}: {
  size?: number;
  color?: string;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function SparkIcon({
  size = 24,
  color = "currentColor",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 1.8l2.4 7.1 7.1 2.4-7.1 2.4L12 20.8l-2.4-7.1L2.5 11.3l7.1-2.4L12 1.8z" />
    </svg>
  );
}

export function StarIcon({
  size = 24,
  color = "currentColor",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.1 1.2-6.5L2.5 9.3l6.6-.9L12 2.4z" />
    </svg>
  );
}

/** Small helper for the common top brand/page row. */
export function BrandRow({
  ctx,
  color,
  muted,
  pill,
  pillBg,
  pillBorder,
  style,
}: {
  ctx: SlideCtx;
  color?: string;
  muted?: string;
  pill?: boolean;
  pillBg?: string;
  pillBorder?: string;
  style?: CSSProperties;
}) {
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
      <Brand ctx={ctx} color={color} />
      <Page
        ctx={ctx}
        color={muted}
        style={
          pill
            ? {
                background: pillBg ?? ctx.palette.surface,
                padding: "9px 18px",
                borderRadius: 999,
                border: `2px solid ${pillBorder ?? ctx.palette.surface}`,
              }
            : undefined
        }
      />
    </div>
  );
}

/** Kicker rendered inside a wrapper when the wrapper needs conditional display. */
export function Kicker({
  ctx,
  style,
  placeholder = "Kicker",
  hl,
}: {
  ctx: SlideCtx;
  style?: CSSProperties;
  placeholder?: string;
  hl?: string;
}) {
  return (
    <T
      ctx={ctx}
      field="kicker"
      hl={hl}
      placeholder={placeholder}
      style={{
        fontFamily: ctx.fonts.body,
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: ctx.palette.accent,
        ...style,
      }}
    />
  );
}

export function HandlePill({
  ctx,
  style,
}: {
  ctx: SlideCtx;
  style?: CSSProperties;
}) {
  const handle = displayHandle(ctx.deck.brand.handle);
  if (!handle) return null;
  const p = ctx.palette;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: p.accent,
        color: p.accentText,
        padding: "14px 28px",
        borderRadius: 999,
        fontFamily: ctx.fonts.heading,
        fontWeight: 800,
        fontSize: 27,
        ...style,
      }}
    >
      {handle}
    </span>
  );
}

export function Swipe({
  ctx,
  style,
}: {
  ctx: SlideCtx;
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        fontSize: 26,
        fontWeight: 700,
        color: ctx.palette.muted,
        ...style,
      }}
    >
      Swipe →
    </span>
  );
}

export function DotGrid({
  color,
  size = 36,
  dot = 3,
  style,
}: {
  color: string;
  size?: number;
  dot?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `radial-gradient(${color} ${dot}px, transparent ${dot}px)`,
        backgroundSize: `${size}px ${size}px`,
        ...style,
      }}
    />
  );
}

export function LineGrid({
  color,
  size = 72,
  style,
}: {
  color: string;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
        ...style,
      }}
    />
  );
}

export function Rings({
  palette,
  style,
}: {
  palette: Palette;
  style?: CSSProperties;
}) {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", ...style }}>
      <div
        style={{
          position: "absolute",
          right: -150,
          top: -170,
          width: 520,
          height: 520,
          borderRadius: "50%",
          border: `4px solid ${palette.accent}22`,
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
          border: `4px solid ${palette.accent}1c`,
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
          border: `4px solid ${palette.text}10`,
        }}
      />
    </div>
  );
}

export function BoltIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M13.5 1.8L3.8 13.4h6.1L9.7 22.2l10.5-12.6h-6.5l-.2-7.8z" />
    </svg>
  );
}

export function HeartIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 21s-7.5-4.6-9.6-9.1C.8 8.5 2.8 4.7 6.7 4.7c2.1 0 3.7 1.1 5.3 3 1.6-1.9 3.2-3 5.3-3 3.9 0 5.9 3.8 4.3 7.2C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

export function CommentIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.4 9.4 0 0 1-4-.9L3 21l1.7-4.6A8 8 0 0 1 3.6 11.5 8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z" />
    </svg>
  );
}

export function MailIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M3.5 7l8.5 6 8.5-6" />
    </svg>
  );
}

export function BookIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17.5H6.5A2.5 2.5 0 0 0 4 22V4.5z" />
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    </svg>
  );
}

export function GiftIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13" />
      <path d="M12 8C10.5 4 6 4.5 7 7.5 7.7 9.4 10.5 8.5 12 8zM12 8c1.5-4 6-3.5 5-0.5-0.7 1.9-3.5 1-5 0.5z" />
    </svg>
  );
}

export function ClockIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function BarIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round">
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  );
}

export function useTemplateProps(ctx: SlideCtx, template: TemplateDef) {
  const dims = getDimensions(ctx.deck.aspect);
  return { ctx, template, dims, square: dims.h <= 1080 };
}
