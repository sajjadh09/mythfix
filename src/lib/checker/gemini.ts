/**
 * Minimal Gemini REST client (generateContent with JSON output).
 * Model: gemini-3.8-flash, a stable Flash model with a free tier, per
 * https://ai.google.dev/gemini-api/docs/models and
 * https://ai.google.dev/gemini-api/docs/pricing (checked 2027-01-01).
 * The key is read on the server only and never logged or returned.
 */

const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash"];
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export class GeminiError extends Error {
  constructor(public code: "missing_key" | "failed") {
    super(code);
  }
}

export async function geminiJson<T>(opts: {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("missing_key");

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: opts.schema,
      temperature: 0.2,
    },
  });

  for (const model of MODELS) {
    try {
      const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(opts.timeoutMs ?? 25000),
        cache: "no-store",
      });
      // Try the next model only if this one is not found.
      if (res.status === 404) continue;
      if (!res.ok) throw new GeminiError("failed");
      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("");
      if (!text) throw new GeminiError("failed");
      return JSON.parse(text) as T;
    } catch (e) {
      if (e instanceof GeminiError) throw e;
      throw new GeminiError("failed");
    }
  }
  throw new GeminiError("failed");
}
