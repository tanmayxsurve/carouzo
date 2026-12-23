"use client";

import React, { useRef } from "react";
import {
  parseSegments,
  stripMarkers,
  type Deck,
  type Palette,
  type Slide,
} from "@/lib/deck";

export type EditableField = "kicker" | "headline" | "body" | "quoteAuthor";

export type SlideCtx = {
  slide: Slide;
  deck: Deck;
  palette: Palette;
  fonts: { heading: string; body: string };
  index: number;
  total: number;
  editable?: boolean;
  onCommit?: (field: EditableField, value: string) => void;
};

export type SlideProps = { ctx: SlideCtx };

export function hexA(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full || "000000", 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function markupToHtml(text: string, hl: string, hlItalic?: boolean): string {
  return parseSegments(text)
    .map((seg) =>
      seg.hl
        ? `<span data-hl="1" style="color:${hl};${hlItalic ? "font-style:italic;" : ""}">${escapeHtml(seg.text)}</span>`
        : escapeHtml(seg.text)
    ).join("");
}

function serialize(el: HTMLElement): string {
  let out = "";
  el.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.textContent ?? "";
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const node = child as HTMLElement;
      if (node.hasAttribute("data-hl")) {
        out += `*${node.textContent ?? ""}*`;
      } else if (node.tagName === "BR") {
        out += "\n";
      } else if (node.tagName === "DIV" || node.tagName === "P") {
        if (out && !out.endsWith("\n")) out += "\n";
        out += serialize(node);
      } else {
        out += serialize(node);
      }
    }
  });
  return out;
}

export function Highlighted({
  text,
  hl,
  hlItalic,
}: {
  text?: string;
  hl: string;
  hlItalic?: boolean;
}) {
  const segs = parseSegments(text);
  return (
    <>
      {segs.map((seg, i) =>
        seg.hl ? (
          <span
            key={i}
            style={{ color: hl, fontStyle: hlItalic ? "italic" : undefined }}
          >
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

type TProps = {
  ctx: SlideCtx;
  field: EditableField;
  hl?: string;
  hlItalic?: boolean;
  style?: React.CSSProperties;
  className?: string;
  placeholder?: string;
  singleLine?: boolean;
  value?: string;
};

/**
 * Text node that is plain-highlighted in preview/export, and becomes
 * WYSIWYG inline-editable when ctx.editable is set.
 */
export function T({
  ctx,
  field,
  hl,
  hlItalic,
  style,
  className,
  placeholder,
  singleLine,
  value,
}: TProps) {
  const text = value ?? ctx.slide[field] ?? "";
  const hlColor = hl ?? ctx.palette.accent;
  const editable = !!ctx.editable && !!ctx.onCommit;
  const ref = useRef<HTMLDivElement>(null);
  const skipCommit = useRef(false);

  if (!editable) {
    if (!text) return null;
    return (
      <div className={className} style={{ whiteSpace: "pre-wrap", ...style }}>
        <Highlighted text={text} hl={hlColor} hlItalic={hlItalic} />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`${className ?? ""} editable-text`}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      style={{
        whiteSpace: "pre-wrap",
        outline: "none",
        cursor: "text",
        ...style,
      }}
      dangerouslySetInnerHTML={{
        __html: markupToHtml(text, hlColor, hlItalic),
      }}
      onFocus={(e) => {
        e.currentTarget.style.boxShadow = `0 0 0 3px ${hexA(hlColor, 0.45)}`;
        e.currentTarget.style.borderRadius = "10px";
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          skipCommit.current = true;
          e.currentTarget.blur();
        }
        if (singleLine && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
        e.stopPropagation();
      }}
      onPaste={(e) => {
        e.preventDefault();
        const plain = e.clipboardData.getData("text/plain");
        if (singleLine) {
          document.execCommand("insertText", false, plain.replace(/\s*\n\s*/g, " "));
        } else {
          document.execCommand("insertText", false, plain);
        }
      }}
      onBlur={(e) => {
        const el = e.currentTarget;
        el.style.boxShadow = "";
        if (skipCommit.current) {
          skipCommit.current = false;
          el.innerHTML = markupToHtml(text, hlColor, hlItalic);
          return;
        }
        const next = serialize(el).replace(/\n+$/g, "");
        if (next !== text) ctx.onCommit?.(field, next);
        // Normalise the DOM so the markup renders highlighted again.
        el.innerHTML = markupToHtml(next, hlColor, hlItalic);
      }}
    />
  );
}

/** Scale factor for vertical elements on canvases taller than 4:5. */
export function tallScale(dims: { w: number; h: number }): number {
  return dims.h > 1350 ? dims.h / 1350 : 1;
}

export function fitHeadline(
  text: string,
  base: number,
  min: number,
  free = 26,
  perChar = 1.2
): number {
  const len = stripMarkers(text).length;
  return Math.round(Math.max(min, base - Math.max(0, len - free) * perChar));
}

export function ImageSlot({
  ctx,
  style,
  placeholderLabel = "Add a photo",
  imgStyle,
}: {
  ctx: SlideCtx;
  style?: React.CSSProperties;
  placeholderLabel?: string;
  imgStyle?: React.CSSProperties;
}) {
  const image = ctx.slide.image;
  const p = ctx.palette;
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        background: p.surface,
        ...style,
      }}
    >
      {image?.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.src}
          alt={image.alt ?? ""}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            ...imgStyle,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            background: `radial-gradient(circle at 30% 25%, ${hexA(p.accent, 0.22)} 0%, transparent 55%), ${p.surface}`,
            color: p.muted,
            fontFamily: ctx.fonts.body,
          }}
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke={p.accent}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
          <div style={{ fontSize: 26, letterSpacing: "0.04em" }}>
            {placeholderLabel}
          </div>
        </div>
      )}
    </div>
  );
}

export function BrandMark({
  ctx,
  color,
  dotColor,
  style,
}: {
  ctx: SlideCtx;
  color?: string;
  dotColor?: string;
  style?: React.CSSProperties;
}) {
  const { brand } = ctx.deck;
  const { palette, fonts } = ctx;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontFamily: fonts.body,
        fontWeight: 600,
        fontSize: 26,
        letterSpacing: "0.02em",
        color: color ?? palette.text,
        ...style,
      }}
    >
      {brand.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logo}
          alt=""
          crossOrigin="anonymous"
          draggable={false}
          style={{
            height: 44,
            width: 44,
            objectFit: "cover",
            borderRadius: 10,
            display: "block",
          }}
        />
      ) : (
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: 99,
            background: dotColor ?? palette.accent,
            display: "inline-block",
            flexShrink: 0,
          }}
        />
      )}
      <span>{brand.name}</span>
    </div>
  );
}
