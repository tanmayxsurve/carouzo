import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShareView } from "./ShareView";
import { getPublicDeck } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";
import { siteUrl } from "@/lib/server/dodo";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const { DB } = await getBindings();
  const deck = DB ? await getPublicDeck(DB, id) : null;
  if (!deck) {
    return { title: "Carousel not found — Carouzo" };
  }
  const brand = deck.brand?.name?.trim() || "Carouzo creator";
  const by = deck.brand?.handle?.trim() ? ` · ${deck.brand.handle}` : "";
  return {
    title: `${deck.title} — ${brand}${by} | Carouzo`,
    description:
      `${deck.title}: an AI-crafted carousel by ${brand}${by}, made with Carouzo. Make your own for free.`.slice(0, 200),
    openGraph: {
      type: "website",
      title: `${deck.title} — made with Carouzo`,
      description: `A carousel by ${brand}${by}, made with Carouzo. Make your own for free.`,
      siteName: "Carouzo",
      url: `${siteUrl()}/c/${encodeURIComponent(id)}`,
    },
    twitter: { card: "summary", title: `${deck.title} — made with Carouzo` },
  };
}

export default async function SharePage({ params }: PageProps) {
  const { id } = await params;
  const { DB } = await getBindings();
  const deck = DB ? await getPublicDeck(DB, id) : null;
  if (!deck) notFound();
  return <ShareView deck={deck} />;
}