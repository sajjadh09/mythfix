/**
 * Google Fact Check Tools API: claims:search.
 * https://developers.google.com/fact-check/tools/api/reference/rest/v1alpha1/claims/search
 * Key read on the server only, never logged or returned.
 */

export interface FactCheckItem {
  claim: string;
  claimant?: string;
  publisher: string;
  rating: string;
  url: string;
  reviewTitle?: string;
}

export type FactCheckResult =
  | { status: "ok"; items: FactCheckItem[] }
  | { status: "missing_key" | "failed" };

interface ApiClaim {
  text?: string;
  claimant?: string;
  claimReview?: {
    publisher?: { name?: string; site?: string };
    url?: string;
    title?: string;
    textualRating?: string;
  }[];
}

export async function searchFactChecks(query: string): Promise<FactCheckResult> {
  const key = process.env.FACTCHECK_API_KEY;
  if (!key) return { status: "missing_key" };

  const params = new URLSearchParams({
    query: query.slice(0, 300),
    languageCode: "en",
    pageSize: "5",
    key,
  });

  try {
    const res = await fetch(
      `https://factchecktools.googleapis.com/v1alpha1/claims:search?${params}`,
      { signal: AbortSignal.timeout(10000), cache: "no-store" }
    );
    if (!res.ok) return { status: "failed" };
    const data = (await res.json()) as { claims?: ApiClaim[] };
    const items: FactCheckItem[] = [];
    for (const c of data.claims ?? []) {
      const review = c.claimReview?.find((r) => r.url && /^https:\/\//.test(r.url));
      if (!c.text || !review?.url) continue;
      items.push({
        claim: c.text,
        claimant: c.claimant,
        publisher: review.publisher?.name || review.publisher?.site || "Unknown publisher",
        rating: review.textualRating || "",
        url: review.url,
        reviewTitle: review.title,
      });
    }
    return { status: "ok", items: items.slice(0, 5) };
  } catch {
    return { status: "failed" };
  }
}
