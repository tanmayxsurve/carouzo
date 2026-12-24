import { GoogleGenAI } from "@google/genai";

type GenerateContentResult = Awaited<
  ReturnType<GoogleGenAI["models"]["generateContent"]>
>;

/**
 * Calls Gemini with a strict JSON schema, auto-falling back to a second model
 * when the primary is overloaded (503) or unavailable. Returns the raw JSON
 * text. Throws on empty/bad responses (callers map errors to user messages).
 */
export async function callGeminiJson(opts: {
  system: string;
  contents: string;
  schema: object;
  temperature?: number;
  maxTokens?: number;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key missing");
  }
  const primary = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  // Cheapest model only: the retry stays on flash-lite. No 5× fallback cost.
  const fallback = process.env.GEMINI_MODEL_FALLBACK || "gemini-3.5-flash-lite";

  const runModel = async (model: string): Promise<GenerateContentResult> => {
    const ai = new GoogleGenAI({ apiKey });
    return ai.models.generateContent({
      model,
      contents: opts.contents,
      config: {
        systemInstruction: opts.system,
        responseMimeType: "application/json",
        responseJsonSchema: opts.schema,
        temperature: opts.temperature ?? 0.9,
        maxOutputTokens: opts.maxTokens ?? 8192,
      },
    });
  };

  let response: GenerateContentResult;
  try {
    response = await runModel(primary);
  } catch (err) {
    const transient =
      err instanceof Error && /high demand|UNAVAILABLE|503|quota/i.test(err.message);
    const modelGone =
      err instanceof Error &&
      /NOT_FOUND|no longer available|is not found for API version/i.test(err.message);
    if (transient || (modelGone && fallback !== primary)) {
      console.warn(
        `Gemini ${primary} failed, retrying on ${fallback}:`,
        (err as Error).message
      );
      // A transient 503 retry on the same cheap model is fine; a gone model is
      // only retried when a different model is configured.
      if (fallback !== primary || transient) {
        response = await runModel(fallback);
      } else {
        throw err;
      }
    } else {
      throw err;
    }
  }

  const text = response.text;
  if (!text) throw new Error("Empty response from model");
  return text;
}

/** Best-effort JSON extraction from a model response. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Model did not return JSON");
  }
}