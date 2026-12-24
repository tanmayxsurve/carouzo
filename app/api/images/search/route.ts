import { NextResponse } from "next/server";
import { searchStockImages, stockConfigured } from "@/lib/images";
import { getCurrentUserId } from "@/lib/server/auth";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

export async function GET(req: Request) {
  // Burst protection so one account can't hammer the Unsplash API quota.
  if (rateLimited(clientIp(req), { max: 60 })) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "You're searching a bit fast — try again in a few minutes.",
      },
      { status: 429 }
    );
  }
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { error: "unauthorized", message: "Please sign in to search stock photos." },
      { status: 401 }
    );
  }
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const orientationParam = url.searchParams.get("orientation");
  const orientation =
    orientationParam === "landscape" ||
    orientationParam === "squarish" ||
    orientationParam === "portrait"
      ? orientationParam
      : "portrait";

  if (!stockConfigured()) {
    return NextResponse.json({
      configured: false,
      results: [],
      message: "Stock photo search is unavailable right now. You can still upload your own images.",
    });
  }
  if (!q) {
    return NextResponse.json({ configured: true, results: [] });
  }
  const results = await searchStockImages(q, { perPage: 12, orientation });
  return NextResponse.json({
    configured: true,
    results: results.map((r) => ({
      id: r.id,
      src: r.src,
      thumb: r.thumb,
      alt: r.alt,
      credit: r.credit,
      creditUrl: r.creditUrl,
      width: r.width,
      height: r.height,
      author: r.author,
    })),
  });
}
