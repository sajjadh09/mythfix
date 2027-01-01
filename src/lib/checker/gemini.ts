/**
 * Minimal Gemini REST client (generateContent with JSON output).
 * Main model: gemini-3.8-flash, a stable Flash model with a free tier, per
 * https://ai.google.dev/gemini-api/docs/models and
 * https://ai.google.dev/gemini-api/docs/pricing (checked 2027-01-01).
 * The key is read on the server only and never logged or returned.
 */

/**
 * Tried in order. If the first model fails or is too slow, the next one is
 * used. Thinking levels per model are from https://ai.google.dev/gemini-api/docs/thinking
 * (3.8 Flash: low/medium/high; 3.5 Flash-Lite: minimal by default).
 */
const MODELS: { name: string; thinkingLevel?: string; timeoutMs: number }[] = [
  { name: "gemini-3.8-flash", thinkingLevel: "low", timeoutMs: 12000 },
  { name: "gemini-3.5-flash-lite", timeoutMs: 9000 },
];
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export class GeminiError extends Error {
  /** detail is a safe, short reason such as "http_429:RESOURCE_EXHAUSTED" (never the key or the claim). */
  constructor(
    public code: "missing_key" | "failed",
    public detail = ""
  ) {
    super(code);
  }
}

async function safeReason(res: Response): Promise<string> {
  try {
    const data = await res.json();
    const status = typeof data?.error?.status === "string" ? data.error.status : "";
    return `http_${res.status}${/^[A-Z_]{1,40}$/.test(status) ? `:${status}` : ""}`;
  } catch {
    return `http_${res.status}`;
  }
}

export async function geminiJson<T>(opts: {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("missing_key");

  const details: string[] = [];
  for (const model of MODELS) {
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: opts.schema,
        temperature: 0.2,
        ...(model.thinkingLevel ? { thinkingConfig: { thinkingLevel: model.thinkingLevel } } : {}),
      },
    });
    try {
      const res = await fetch(`${ENDPOINT}/${model.name}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.timeout(model.timeoutMs),
        cache: "no-store",
      });
      if (!res.ok) {
        details.push(`${model.name}:${await safeReason(res)}`);
        continue;
      }
      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts
        ?.filter((p: { thought?: boolean }) => !p.thought)
        .map((p: { text?: string }) => p.text ?? "")
        .join("");
      if (!text) {
        details.push(`${model.name}:empty_response`);
        continue;
      }
      return JSON.parse(text) as T;
    } catch (e) {
      const name = e instanceof Error ? e.name : "error";
      details.push(`${model.name}:${/^[A-Za-z]{1,30}$/.test(name) ? name : "error"}`);
    }
  }
  throw new GeminiError("failed", details.join("|"));
}
