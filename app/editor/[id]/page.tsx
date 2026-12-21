import type { Metadata } from "next";
import { EditorClient } from "./EditorClient";
import { requirePageAuth } from "@/lib/server/page-auth";

export const metadata: Metadata = {
  title: "Edit carousel — Carousel",
};

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requirePageAuth(`/editor/${encodeURIComponent(id)}`);
  return <EditorClient deckId={decodeURIComponent(id)} />;
}
