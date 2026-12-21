"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2, Search, Upload, X } from "lucide-react";
import { useAppConfig } from "@/components/AppConfig";
import { fileToOptimizedDataUrl } from "@/lib/export";
import { storeImageDataUrl } from "@/lib/upload";
import type { SlideImage } from "@/lib/deck";

type StockResult = {
  id: string;
  src: string;
  thumb: string;
  alt: string;
  credit: string;
  creditUrl: string;
};

export function ImagePicker({
  image,
  onChange,
}: {
  image?: SlideImage | null;
  onChange: (img: SlideImage | null) => void;
}) {
  const { authEnabled } = useAppConfig();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StockResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [stockMessage, setStockMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setStockMessage(null);
    try {
      const res = await fetch(`/api/images/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!data.configured) {
        setResults([]);
        setStockMessage(
          data.message ?? "Stock search isn't configured."
        );
      } else {
        setResults(data.results ?? []);
        if ((data.results ?? []).length === 0) {
          setStockMessage("No photos found — try a different phrase.");
        }
      }
    } catch {
      setResults([]);
      setStockMessage("Couldn't reach the stock photo search.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      if (!file.type.startsWith("image/")) {
        throw new Error("Please choose an image file.");
      }
      const dataUrl = await fileToOptimizedDataUrl(file, 1280, { quality: 0.8 });
      const src = authEnabled ? await storeImageDataUrl(dataUrl) : dataUrl;
      onChange({ src, alt: file.name.replace(/\.[a-z0-9]+$/i, "") });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {image?.src ? (
        <div className="relative overflow-hidden rounded-xl border border-app-border bg-app-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt={image.alt ?? ""}
            className="h-28 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            title="Remove image"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black"
          >
            <X size={14} />
          </button>
          {image.credit && (
            <div className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-2.5 py-1 text-[10px] text-white/90">
              {image.creditUrl ? (
                <a
                  href={image.creditUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-white/40 underline-offset-2"
                >
                  {image.credit}
                </a>
              ) : (
                image.credit
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center gap-2 rounded-xl border border-dashed border-app-border-strong bg-app-input text-[12px] text-app-muted">
          <ImageIcon size={16} />
          No image yet
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 rounded-lg border border-app-border bg-app-panel px-3 py-2 text-[12.5px] font-semibold text-app-text transition hover:bg-app-hover disabled:opacity-50"
        >
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {uploading ? "Uploading…" : image?.src ? "Replace with upload" : "Upload image"}
        </button>
      </div>
      {uploadError && <p className="text-[11.5px] text-red-500">{uploadError}</p>}

      <div className="rounded-xl border border-app-border bg-app-input p-3">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-app-muted">
          Stock photos
        </div>
        <form onSubmit={search} className="flex gap-1.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. mountain sunrise"
            className="min-w-0 flex-1 rounded-lg border border-app-border bg-app-panel px-2.5 py-1.5 text-[12.5px] text-app-text outline-none placeholder:text-app-faint focus:border-app-ink"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="flex items-center gap-1 rounded-lg bg-app-ink px-3 py-1.5 text-[12px] font-semibold text-app-ink-fg transition hover:opacity-90 disabled:opacity-40"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
          </button>
        </form>
        {stockMessage && (
          <p className="mt-2 text-[11.5px] leading-snug text-app-muted">{stockMessage}</p>
        )}
        {results && results.length > 0 && (
          <div className="mt-2.5 grid max-h-52 grid-cols-4 gap-1.5 overflow-y-auto pr-0.5">
            {results.map((r) => {
              const active = image?.src === r.src;
              return (
                <button
                  key={r.id}
                  type="button"
                  title={r.credit}
                  onClick={() =>
                    onChange({
                      src: r.src,
                      alt: r.alt,
                      credit: r.credit,
                      creditUrl: r.creditUrl,
                    })
                  }
                  className={`relative aspect-[4/5] overflow-hidden rounded-md bg-app-soft ring-offset-1 transition ${
                    active ? "ring-2 ring-app-ink" : "hover:opacity-85"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.thumb}
                    alt={r.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
