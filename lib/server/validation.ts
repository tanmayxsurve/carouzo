import { z } from "zod";
import {
  ASPECT_IDS,
  PLATFORM_IDS,
  TEMPLATE_IDS,
  isAspectSupported,
} from "../deck";
import { resolveTemplateId } from "../templates";

export const paletteSchema = z.object({
  bg: z.string().max(64),
  surface: z.string().max(64),
  text: z.string().max(64),
  muted: z.string().max(64),
  accent: z.string().max(64),
  accentText: z.string().max(64),
});

export const brandSchema = z.object({
  name: z.string().max(120),
  handle: z.string().max(120),
  // Cloud uploads store an R2-backed /api/assets/... URL; allow modest URLs only.
  logo: z.string().max(4096).optional(),
});

const idSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid id.");

export const slideSchema = z.object({
  id: idSchema,
  layout: z.enum(["cover", "text", "image", "quote", "list", "cta"]),
  kicker: z.string().max(240).optional(),
  headline: z.string().max(600),
  body: z.string().max(4000).optional(),
  bullets: z.array(z.string().max(500)).max(20).optional(),
  quoteAuthor: z.string().max(160).optional(),
  stats: z
    .array(
      z.object({
        label: z.string().max(120),
        value: z.string().max(80),
      })
    )
    .max(12)
    .nullable()
    .optional(),
  image: z
    .object({
      src: z.string().min(1).max(4096),
      alt: z.string().max(600).optional(),
      credit: z.string().max(400).optional(),
      creditUrl: z.string().max(2048).optional(),
    })
    .nullable()
    .optional(),
});

export const deckSchema = z
  .object({
    id: idSchema,
    title: z.string().max(200),
    is_public: z.boolean().optional(),
    platform: z.enum(PLATFORM_IDS),
    aspect: z.enum(ASPECT_IDS),
    templateId: z.preprocess(
      (value) => resolveTemplateId(value) ?? value,
      z.enum(TEMPLATE_IDS)
    ),
    paletteId: z.string().min(1).max(80),
    palette: paletteSchema,
    fontPairId: z.string().min(1).max(80),
    textSize: z.enum(["sm", "md", "lg"]).optional(),
    textAlign: z.enum(["left", "center", "right"]).optional(),
    brand: brandSchema,
    slides: z.array(slideSchema).min(1).max(20),
    createdAt: z.number().int(),
    updatedAt: z.number().int(),
  })
  .refine((deck) => isAspectSupported(deck.platform, deck.aspect), {
    message: "That format isn't available for this platform.",
    path: ["aspect"],
  });

export const saveDeckRequestSchema = z.object({
  deck: deckSchema,
});

export const saveSettingsRequestSchema = z.object({
  defaultBrand: brandSchema,
});

/** AI rewrite request: rewrite the whole deck or a single slide. */
export const rewriteRequestSchema = z.object({
  target: z.enum(["deck", "slide"]),
  slideId: idSchema.optional(),
  instruction: z.string().trim().min(2).max(500),
  deck: deckSchema,
});

export type RewriteRequest = z.infer<typeof rewriteRequestSchema>;

export const uploadAssetRequestSchema = z.object({
  dataUrl: z.string().min(1).max(8_000_000),
});
