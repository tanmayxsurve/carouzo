"use client";

import { LogoMark } from "@/components/Logo";

/**
 * Carouzo watermark burned into exported slides for free-plan users. Rendered
 * as part of the slide canvas during export so it works identically across all
 * templates, aspect ratios and both PNG and PDF exports.
 */
export function ExportWatermark() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        right: 26,
        bottom: 26,
        zIndex: 999,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 18px 9px 10px",
        borderRadius: 999,
        background: "rgba(255, 255, 255, 0.94)",
        border: "1px solid rgba(14, 16, 20, 0.12)",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.22)",
        color: "#0E1014",
        fontFamily:
          "'Plus Jakarta Sans Variable', 'Helvetica Neue', Arial, sans-serif",
        fontSize: 24,
        fontWeight: 800,
        letterSpacing: "-0.02em",
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      <LogoMark size={30} />
      <span>Made with Carouzo</span>
    </div>
  );
}
