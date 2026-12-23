"use client";

import type { ComponentType } from "react";
import type { SlideCtx } from "../shared";
import type { TemplateDef } from "@/lib/templates";
import type { TemplateId } from "@/lib/deck";
import type { DesignProps } from "./designKit";
import {
  ChecklistTips,
  CreatorToolbox,
  MistakeFix,
  NumberedStack,
  QuickTips,
} from "./designs/Listicle";
import {
  ActionChecklist,
  FrameworkGrid,
  Playbook,
  StepCards,
} from "./designs/Howto";
import { FounderStory, JourneyNotes, JourneyTimeline } from "./designs/Story";
import { BeforeAfter, MythFact, Versus } from "./designs/Comparison";
import {
  BuildInPublic,
  CaseStudyReport,
  ResultsBoard,
} from "./designs/CaseStudy";
import {
  FeatureFocus,
  LaunchDay,
  OfferBoard,
} from "./designs/Product";
import { BigNumbers, StatCards, SurveyReport } from "./designs/Data";
import { DeepDive, Explainer } from "./designs/Educational";
import { HotTake, QuoteSpotlight } from "./designs/Quote";
import { LeadMagnet, NewsletterPush } from "./designs/Cta";

const DESIGNS: Record<TemplateId, ComponentType<DesignProps>> = {
  "tips-checklist": ChecklistTips,
  "tips-numbered": NumberedStack,
  "tips-toolbox": CreatorToolbox,
  "tips-mistakes": MistakeFix,
  "tips-quick": QuickTips,
  "howto-steps": StepCards,
  "howto-playbook": Playbook,
  "howto-checklist": ActionChecklist,
  "howto-framework": FrameworkGrid,
  "story-founder": FounderStory,
  "story-timeline": JourneyTimeline,
  "story-notebook": JourneyNotes,
  "myth-fact": MythFact,
  versus: Versus,
  "before-after": BeforeAfter,
  "case-study-report": CaseStudyReport,
  "case-results": ResultsBoard,
  "build-in-public": BuildInPublic,
  "product-launch": LaunchDay,
  "product-features": FeatureFocus,
  "product-offer": OfferBoard,
  "big-numbers": BigNumbers,
  "stat-cards": StatCards,
  "survey-report": SurveyReport,
  explainer: Explainer,
  "deep-dive": DeepDive,
  "quote-spotlight": QuoteSpotlight,
  "hot-take": HotTake,
  "lead-magnet": LeadMagnet,
  "newsletter-push": NewsletterPush,
};

export function CarouselTemplate({
  ctx,
  template,
}: {
  ctx: SlideCtx;
  template: TemplateDef;
}) {
  const Design = DESIGNS[template.id] ?? ChecklistTips;
  return <Design ctx={ctx} template={template} />;
}
