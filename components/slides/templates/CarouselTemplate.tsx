"use client";

import type { SlideCtx } from "../shared";
import type { TemplateDef } from "@/lib/templates";
import { BoldTemplate } from "./Bold";
import { CardsTemplate } from "./Cards";
import { CompareTemplate } from "./Compare";
import { CtaTemplate } from "./Cta";
import { DataTemplate } from "./Data";
import { EditorialTemplate } from "./Editorial";
import { NumberedTemplate } from "./Numbered";
import { QuoteTemplate } from "./Quote";
import { StepsTemplate } from "./Steps";

export function CarouselTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  switch (template.engine) {
    case "numbered":
      return <NumberedTemplate ctx={ctx} template={template} />;
    case "bold":
      return <BoldTemplate ctx={ctx} template={template} />;
    case "compare":
      return <CompareTemplate ctx={ctx} template={template} />;
    case "steps":
      return <StepsTemplate ctx={ctx} template={template} />;
    case "editorial":
      return <EditorialTemplate ctx={ctx} template={template} />;
    case "data":
      return <DataTemplate ctx={ctx} template={template} />;
    case "quote":
      return <QuoteTemplate ctx={ctx} template={template} />;
    case "cta":
      return <CtaTemplate ctx={ctx} template={template} />;
    case "cards":
    default:
      return <CardsTemplate ctx={ctx} template={template} />;
  }
}
