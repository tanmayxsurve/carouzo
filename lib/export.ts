"use client";

import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { domToPng } from "modern-screenshot";
import JSZip from "jszip";
import { jsPDF } from "jspdf";
import { SlideCanvas } from "@/components/slides/SlideCanvas";
import { getDimensions, type Deck } from "./deck";

export type ExportProgress = {
  current: number;
  total: number;
  label: string;
};

function nextFrame(): Promise<void> {
  return new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
}

async function waitForAssets(host: HTMLElement): Promise<void> {
  try {
    await document.fonts?.ready;
  } catch {
    /* ignore */
  }
  const imgs = Array.from(host.querySelectorAll("img"));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) return resolve();
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        })
    )
  );
  await nextFrame();
}

const EXPORT_WIDTH_ATTR = "data-ms-w";
const EXPORT_HEIGHT_ATTR = "data-ms-h";

/**
 * modern-screenshot copies every element's computed width/height (in px) into
 * inline styles. That freezes content-sized flex items (e.g. bullet text
 * spans) at their tight max-content width and single-line height, so any tiny
 * font-metric difference in the rendered SVG makes the last word wrap and
 * overflow its box. Mark the authored inline sizes instead, then restore only
 * those in the clone so auto-sized elements reflow like they do on screen.
 */
function markAuthoredSizes(host: HTMLElement): void {
  const els: Element[] = [host, ...Array.from(host.querySelectorAll("*"))];
  for (const el of els) {
    if (!(el instanceof HTMLElement)) continue;
    el.setAttribute(EXPORT_WIDTH_ATTR, el.style.width);
    el.setAttribute(EXPORT_HEIGHT_ATTR, el.style.height);
  }
}

function restoreAuthoredSizes(cloned: Node): void {
  if (!(cloned instanceof HTMLElement)) return;
  const w = cloned.getAttribute(EXPORT_WIDTH_ATTR);
  const h = cloned.getAttribute(EXPORT_HEIGHT_ATTR);
  if (w === null || h === null) return;
  if (w) cloned.style.width = w;
  else cloned.style.removeProperty("width");
  if (h) cloned.style.height = h;
  else cloned.style.removeProperty("height");
  // Chrome exposes logical aliases of width/height; they also freeze layout.
  cloned.style.removeProperty("inline-size");
  cloned.style.removeProperty("block-size");
  cloned.removeAttribute(EXPORT_WIDTH_ATTR);
  cloned.removeAttribute(EXPORT_HEIGHT_ATTR);
}

/**
 * Renders one slide offscreen at full resolution and returns a PNG data URL.
 * `watermark` defaults to true so free-plan exports stay watermarked unless a
 * caller explicitly confirms an active paid plan.
 */
export async function renderSlideToPng(
  deck: Deck,
  index: number,
  watermark = true
): Promise<string> {
  const { w, h } = getDimensions(deck.aspect);
  const slide = deck.slides[index];
  if (!slide) throw new Error("Slide not found");

  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${w}px;height:${h}px;pointer-events:none;z-index:-1;`;
  document.body.appendChild(host);

  const root = createRoot(host);
  try {
    root.render(
      createElement(SlideCanvas, {
        deck,
        slide,
        index,
        total: deck.slides.length,
        watermark,
      })
    );
    await nextFrame();
    await waitForAssets(host);
    markAuthoredSizes(host);

    const dataUrl = await domToPng(host, {
      width: w,
      height: h,
      scale: 1,
      backgroundColor: deck.palette.bg,
      fetch: { requestInit: { mode: "cors" } },
      onCloneEachNode: restoreAuthoredSizes,
    });
    return dataUrl;
  } finally {
    root.unmount();
    host.remove();
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, b64] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? "image/png";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "carousel"
  );
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

export async function exportDeckAsPngZip(
  deck: Deck,
  onProgress?: (p: ExportProgress) => void,
  watermark = true
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder(slugify(deck.title)) ?? zip;
  const total = deck.slides.length;
  const pad = String(total).length;

  for (let i = 0; i < total; i++) {
    onProgress?.({ current: i, total, label: `Rendering slide ${i + 1} of ${total}…` });
    const dataUrl = await renderSlideToPng(deck, i, watermark);
    folder.file(
      `${String(i + 1).padStart(pad, "0")}-slide.png`,
      dataUrlToBlob(dataUrl)
    );
  }
  onProgress?.({ current: total, total, label: "Zipping images…" });
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, `${slugify(deck.title)}.zip`);
}

export async function exportDeckAsPdf(
  deck: Deck,
  onProgress?: (p: ExportProgress) => void,
  watermark = true
): Promise<void> {
  const { w, h } = getDimensions(deck.aspect);
  const orientation = w > h ? "landscape" : "portrait";
  const total = deck.slides.length;
  const pdf = new jsPDF({
    orientation,
    unit: "px",
    format: [w, h],
    compress: true,
  });

  for (let i = 0; i < total; i++) {
    onProgress?.({ current: i, total, label: `Rendering slide ${i + 1} of ${total}…` });
    const dataUrl = await renderSlideToPng(deck, i, watermark);
    if (i > 0) pdf.addPage([w, h], orientation);
    pdf.addImage(dataUrl, "PNG", 0, 0, w, h, undefined, "FAST");
  }
  onProgress?.({ current: total, total, label: "Building PDF…" });
  const blob = pdf.output("blob");
  downloadBlob(blob, `${slugify(deck.title)}.pdf`);
}

/** Resize + compress an uploaded image so it fits comfortably in localStorage. */
export function fileToOptimizedDataUrl(
  file: File,
  maxDim: number,
  opts: { keepPng?: boolean; quality?: number } = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image"));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cw = Math.max(1, Math.round(img.width * scale));
        const ch = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, cw, ch);
        const keepPng = opts.keepPng && file.type === "image/png" && cw * ch <= 500 * 500;
        if (keepPng) {
          resolve(canvas.toDataURL("image/png"));
        } else {
          resolve(canvas.toDataURL("image/jpeg", opts.quality ?? 0.82));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
