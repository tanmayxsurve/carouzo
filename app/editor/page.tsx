import type { Metadata } from "next";
import { EditorHome } from "@/components/editor/EditorHome";
import { requirePageAuth } from "@/lib/server/page-auth";

export const metadata: Metadata = {
  title: "My carousels — Carouzo",
};

export default async function EditorPage() {
  await requirePageAuth("/editor");
  return <EditorHome />;
}