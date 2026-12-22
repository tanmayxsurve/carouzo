import type { Metadata } from "next";
import { GenerateForm } from "@/components/editor/GenerateForm";
import { requirePageAuth } from "@/lib/server/page-auth";

export const metadata: Metadata = {
  title: "Create a carousel — Carouzo",
};

export default async function NewCarouselPage() {
  await requirePageAuth("/editor/new");
  return <GenerateForm />;
}