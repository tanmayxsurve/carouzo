"use client";

import { Editor } from "@/components/editor/Editor";

export function EditorClient({ deckId }: { deckId: string }) {
  return <Editor deckId={deckId} />;
}
