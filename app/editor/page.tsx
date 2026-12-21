import type { Metadata } from "next";
import { GenerateForm } from "@/components/editor/GenerateForm";

export const metadata: Metadata = {
  title: "Create a carousel — Carousel",
};

export default function NewCarouselPage() {
  return <GenerateForm />;
}
