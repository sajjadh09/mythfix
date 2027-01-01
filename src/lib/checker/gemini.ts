/**
 * Minimal Gemini REST client (generateContent with JSON output).
 * Main model: gemini-3.5-flash-lite (gemini-3.8-flash kept returning HTTP 429
 * on the free tier), fallback: gemini-3.8-flash. Models per
 * https://ai.google.dev/gemini-api/docs/models and
 * https://ai.google.dev/gemini-api/docs/pricing (checked 2027-01-01).
 * The key is read on the server only and never logged or returned.
 */

/**
 * Tried in order. Thinking levels per model are from
 * https://ai.google.dev/gemini-api/docs/thinking (3.8 Flash: low/medium/high;
 * 3.5 Flash-Lite: minimal by default).
 * The main model is tried twice if Google says it is busy (HTTP 429 or 503)
 * or it times out; then the fallback model is tried once.
 */
const MODELS: { name: string; thinkingLevel?: string; timeoutMs: number; attempts: number }[] = [
  { name: "gemini-3.5-flash-lite", timeoutMs: 12000, attempts: 2 },
  { name: "gemini-3.8-flash", thinkingLevel: "low", timeoutMs: 15000, attempts: 1 },
];
/** Short wait before the retry, so a busy model has a moment to free up. */
const RETRY_BACKOFF_MS = 800;
/** Never start an attempt with less time than this left before the deadline. */
const MIN_ATTEMPT_MS = 4000;
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export class GeminiError extends Error {
  /** detail is a safe, short reason such as "http_429:RESOURCE_EXHAUSTED" (never the key or the claim). */
  constructor(
    public code: "missing_key" | "failed",
    public detail = "",
    public attempts = 0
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function geminiJson<T>(opts: {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
  /** Epoch ms after which no new attempt is started (keeps the route under its time limit). */
  deadline?: number;
}): Promise<T & { _model: string; _attempts: number; _retryReasons: string[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("missing_key");

  const deadline = opts.deadline ?? Date.now() + 40000;
  const details: string[] = [];
  let attemptsUsed = 0;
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
    for (let attempt = 1; attempt <= model.attempts; attempt++) {
      const left = deadline - Date.now();
      if (left < MIN_ATTEMPT_MS) {
        details.push(`${model.name}:no_time_left`);
        break;
      }
      attemptsUsed++;
      let busy = false;
      try {
        const res = await fetch(`${ENDPOINT}/${model.name}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body,
          signal: AbortSignal.timeout(Math.min(model.timeoutMs, left)),
          cache: "no-store",
        });
        if (!res.ok) {
          details.push(`${model.name}:${await safeReason(res)}`);
          busy = res.status === 429 || res.status === 503;
        } else {
          const data = await res.json();
          const text: string | undefined = data?.candidates?.[0]?.content?.parts
            ?.filter((p: { thought?: boolean }) => !p.thought)
            .map((p: { text?: string }) => p.text ?? "")
            .join("");
          if (text) {
            try {
              const parsed = JSON.parse(text) as T;
              return { ...parsed, _model: model.name, _attempts: attemptsUsed, _retryReasons: details };
            } catch {
              details.push(`${model.name}:bad_json`);
            }
          } else {
            details.push(`${model.name}:empty_response`);
          }
        }
      } catch (e) {
        const name = e instanceof Error ? e.name : "error";
        details.push(`${model.name}:${/^[A-Za-z]{1,30}$/.test(name) ? name : "error"}`);
        busy = name === "TimeoutError" || name === "AbortError";
      }
      // Retry the same model only when it was busy or slow; otherwise go to the fallback.
      if (!busy) break;
      if (attempt < model.attempts) await sleep(RETRY_BACKOFF_MS);
    }
  }
  throw new GeminiError("failed", details.join("|"), attemptsUsed);
}
