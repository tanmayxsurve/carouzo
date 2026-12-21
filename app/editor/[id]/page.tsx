"use client";

import { useParams } from "next/navigation";
import { Editor } from "@/components/editor/Editor";

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return null;
  return <Editor deckId={decodeURIComponent(id)} />;
}
