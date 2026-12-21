/** Uploads a compressed data URL to R2 via /api/assets and returns its URL. */
export async function storeImageDataUrl(dataUrl: string): Promise<string> {
  const res = await fetch("/api/assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUrl }),
  });
  let data: { url?: string; message?: string } = {};
  try {
    data = (await res.json()) as { url?: string; message?: string };
  } catch {
    /* ignore */
  }
  if (!res.ok || !data.url) {
    throw new Error(data.message ?? "Could not save the image. Please try again.");
  }
  return data.url;
}

export async function saveDeckCloud(deck: unknown): Promise<void> {
  const res = await fetch("/api/decks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deck }),
  });
  if (!res.ok) {
    let message = "Could not save your carousel. Please try again.";
    try {
      const data = (await res.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
}
