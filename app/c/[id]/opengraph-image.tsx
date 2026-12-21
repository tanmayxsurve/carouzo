import { ImageResponse } from "next/og";
import { getPublicDeck } from "@/lib/server/data";
import { getBindings } from "@/lib/server/cloudflare";

export const alt = "Made with Carouzo — AI carousel maker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type OgProps = { params: Promise<{ id: string }> };

export default async function Image({ params }: OgProps) {
  const { id } = await params;
  const { DB } = await getBindings();
  const deck = DB ? await getPublicDeck(DB, id) : null;
  if (!deck) return null;

  const brand = deck.brand?.name?.trim() || "Carouzo creator";
  const handle = deck.brand?.handle?.trim() ? deck.brand.handle : "";
  const title = deck.title || "Untitled carousel";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0E1014",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 28,
            fontWeight: 800,
            color: "#D7FF3F",
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "#D7FF3F",
              display: "flex",
            }}
          />
          CAROUZO
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 30, color: "#9BA3AF", fontWeight: 500 }}>
            {brand}
            {handle ? ` · ${handle}` : ""}
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.1,
              maxWidth: 900,
            }}
          >
            {title.slice(0, 90)}
          </div>
          <div style={{ marginTop: 24, fontSize: 26, color: "#D7FF3F", fontWeight: 600 }}>
            Made with Carouzo — AI carousel maker
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}