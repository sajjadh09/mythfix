"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  ExternalLink,
  HeartHandshake,
  Loader2,
  Search,
  ShieldAlert,
} from "lucide-react";
import { ShareButton, type ShareButtonLabels } from "@/components/share/ShareButton";
import { CheckerOfflineNotice, useOffline } from "@/components/offline/OfflineBits";

const MAX = 500;

interface Source {
  label: string;
  organization: string;
  url: string;
}
interface FactCheck {
  claim: string;
  publisher: string;
  rating: string;
  url: string;
}
interface CheckResult {
  ok: true;
  mode: "full" | "limited";
  aiStatus: string;
  verdict: "true" | "false" | "misleading" | "unverified";
  risk: "Safe" | "Careful" | "Dangerous" | null;
  explanation: string;
  whyPeopleBelieve: string;
  whatToDo: string[];
  whenToSeeDoctor: string;
  factChecks: FactCheck[];
  sources: Source[];
  emergency: boolean;
  selfHarm: boolean;
  language: { code: string; name: string } | null;
  cards: { id: string; myth: string; href: string }[];
  factCheckStatus: "ok" | "none" | "unavailable";
  /** Present when this is a saved answer for an example claim. */
  saved?: { date: string };
}

export interface SavedExamplesProp {
  savedAt: string;
  examples: { claim: string; result: Record<string, unknown> }[];
}

/** True when the text has real words (hides headings over empty or "-" text). */
function hasText(text: string | undefined | null): boolean {
  return Boolean(text && /\p{L}{2,}/u.test(text));
}

function normalise(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

const VERDICT_STYLES: Record<CheckResult["verdict"], string> = {
  true: "bg-[#e3f3ea] text-[#165f44] border-[#bfe0cc]",
  false: "bg-[#fbe4dc] text-[#7a2410] border-[#eab8a6]",
  misleading: "bg-[#fbf0dd] text-[#8f5810] border-[#ecd9b4]",
  unverified: "bg-[#eef0f2] text-[#3d4a52] border-[#d5dbe0]",
};
const RISK_STYLES: Record<"Safe" | "Careful" | "Dangerous", string> = {
  Safe: "bg-[#e3f3ea] text-[#165f44] border-[#bfe0cc]",
  Careful: "bg-[#fbf0dd] text-[#8f5810] border-[#ecd9b4]",
  Dangerous: "bg-[#fbe4dc] text-[#7a2410] border-[#eab8a6]",
};

function isSafeHttpUrl(url: string) {
  return /^https:\/\//.test(url);
}

export function RumourChecker({
  savedExamples,
  savedDateLabel,
}: {
  savedExamples?: SavedExamplesProp | null;
  savedDateLabel?: string;
}) {
  const t = useTranslations("checker");
  const locale = useLocale();
  const [claim, setClaim] = useState("");
  /** The exact text the shown result is for (used on the share image). */
  const [checkedClaim, setCheckedClaim] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const offline = useOffline();
  const [lostConnection, setLostConnection] = useState(false);
  const examples = [t("example1"), t("example2"), t("example3")];

  /** The saved live answer for an example claim, if we have one. */
  function savedFor(text: string): CheckResult | null {
    if (!savedExamples) return null;
    const hit = savedExamples.examples.find((e) => normalise(e.claim) === normalise(text));
    if (!hit || hit.result?.ok !== true) return null;
    return { ...(hit.result as unknown as CheckResult), saved: { date: savedExamples.savedAt } };
  }

  async function runCheck(text: string) {
    const trimmed = text.trim();
    setResult(null);
    setError(null);
    if (trimmed.length > MAX) {
      setError(t("errorTooLong", { max: MAX }));
      return;
    }
    if (trimmed.length < 5) {
      setError(t("errorTooShort"));
      return;
    }
    // The checker needs the internet: say so instead of failing.
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setLostConnection(true);
      return;
    }
    setLostConnection(false);
    setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: trimmed, locale }),
      });
      const data = await res.json().catch(() => null);
      if (data?.ok) {
        setCheckedClaim(trimmed);
        setResult(data as CheckResult);
      } else if (data?.error === "too_long") {
        setError(t("errorTooLong", { max: MAX }));
      } else if (data?.error === "too_short") {
        setError(t("errorTooShort"));
      } else if (data?.error === "rate_limited") {
        setError(t("errorRateLimited"));
      } else {
        setError(t("errorGeneric"));
      }
    } catch {
      if (typeof navigator !== "undefined" && !navigator.onLine) setLostConnection(true);
      else setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCheck(claim);
        }}
        className="surface-card p-5 sm:p-7 space-y-4"
      >
        <label htmlFor="claim-input" className="block text-[18px] font-semibold text-[#152420]">
          {t("label")}
        </label>
        <textarea
          id="claim-input"
          value={claim}
          onChange={(e) => setClaim(e.target.value.slice(0, MAX))}
          maxLength={MAX}
          rows={4}
          placeholder={t("placeholder")}
          className="w-full rounded-2xl border border-[#d9d2c4] bg-white px-4 py-3 text-[17px] text-[#152420] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0e6359] focus:border-[#0e6359]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[14px] text-[#4a5954]">
            {t("charCount", { count: claim.length, max: MAX })}
          </span>
          <button
            type="submit"
            disabled={loading || offline}
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-8 rounded-full bg-[#0e6359] text-white text-[17px] font-semibold hover:bg-[#0a4a42] disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="w-5 h-5" aria-hidden="true" />
            )}
            <span>{loading ? t("checking") : t("check")}</span>
          </button>
        </div>

        <div className="pt-2 space-y-2">
          <p className="text-[15px] font-semibold text-[#4a5954]">{t("examplesHeading")}</p>
          <div className="flex flex-wrap gap-2">
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setClaim(ex);
                  setCheckedClaim(ex);
                  setError(null);
                  // Show the saved answer straight away (no waiting for the AI).
                  setResult(savedFor(ex));
                }}
                className="text-left px-4 py-2 rounded-full border border-[#d9d2c4] bg-[#faf8f3] text-[15px] text-[#152420] hover:border-[#0e6359] hover:text-[#0e6359] transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[14px] text-[#4a5954] pt-1">
          <strong>{t("disclaimer")}</strong> {t("privacy")}
        </p>
      </form>

      <div aria-live="polite" className="space-y-4">
        {(offline || lostConnection) && <CheckerOfflineNotice />}
        {error && (
          <p className="rounded-2xl bg-[#fbf0dd] border border-[#ecd9b4] p-4 text-[16px] text-[#5c3a0a]">
            {error}
          </p>
        )}
        {result && <ResultView result={result} claim={checkedClaim} savedDateLabel={savedDateLabel} />}
      </div>
    </div>
  );
}

function ResultView({
  result,
  claim,
  savedDateLabel,
}: {
  result: CheckResult;
  claim: string;
  savedDateLabel?: string;
}) {
  const t = useTranslations("checker");
  const ts = useTranslations("share");
  const tm = useTranslations("mythCards");
  const shareLabels: ShareButtonLabels = {
    button: ts("button"),
    preparing: ts("preparing"),
    failed: ts("failed"),
    previewTitle: ts("previewTitle"),
    imageAlt: ts("imageAlt"),
    shareImage: ts("shareImage"),
    download: ts("download"),
    whatsappText: ts("whatsappText"),
    saveHint: ts("saveHint"),
    close: ts("close"),
    verdict: {
      false: ts("verdict_false"),
      misleading: ts("verdict_misleading"),
      true: ts("verdict_true"),
      unverified: ts("verdict_unverified"),
    },
    claim: t("factCheckClaim"),
    fact: tm("factLabel"),
    whatToDo: tm("whatToDoLabel"),
    source: ts("source"),
    notMedicalAdvice: ts("notMedicalAdvice"),
    trueCaveat: ts("trueCaveat"),
  };
  // No share image for answers about someone's own symptoms or self-harm,
  // or when the AI could not give a full answer.
  const canShare =
    result.mode === "full" && hasText(result.explanation) && !result.emergency && !result.selfHarm;
  // Same saved date as the page's examples: use the server-formatted label.
  const savedDate = result.saved?.date ? savedDateLabel || result.saved.date : "";
  const sources = result.sources.filter((s) => isSafeHttpUrl(s.url));
  const factChecks = result.factChecks.filter((f) => isSafeHttpUrl(f.url)).slice(0, 3);

  return (
    <section aria-labelledby="result-heading" className="space-y-5">
      <h2 id="result-heading" className="sr-only">
        {t("resultHeading")}
      </h2>

      {/* Clinic-now box always comes first. */}
      {result.emergency && (
        <div className="rounded-2xl bg-[#fbe4dc] border-2 border-[#d9826a] p-5 space-y-2">
          <p className="flex items-center gap-2 text-[20px] font-bold text-[#7a2410]">
            <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{t("emergencyTitle")}</span>
          </p>
          <p className="text-[17px] font-semibold text-[#5c1f0d] leading-relaxed">
            {t("emergencyText")}
          </p>
        </div>
      )}
      {result.selfHarm && (
        <div className="rounded-2xl bg-[#fbe4dc] border-2 border-[#d9826a] p-5 space-y-2">
          <p className="flex items-center gap-2 text-[20px] font-bold text-[#7a2410]">
            <HeartHandshake className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{t("selfHarmTitle")}</span>
          </p>
          <p className="text-[17px] font-semibold text-[#5c1f0d] leading-relaxed">
            {t("selfHarmText")}
          </p>
        </div>
      )}

      {result.mode === "limited" && (
        <p className="rounded-2xl bg-[#fbf0dd] border border-[#ecd9b4] p-4 text-[16px] text-[#5c3a0a] flex gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t("aiUnavailable")}</span>
        </p>
      )}

      <div className="surface-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {result.mode === "full" && (
            <span className={`px-4 py-1.5 rounded-full border text-[16px] font-bold ${VERDICT_STYLES[result.verdict]}`}>
              {t("verdictLabel")}: {t(`verdict_${result.verdict}`)}
            </span>
          )}
          {result.risk && (
            <span className={`px-4 py-1.5 rounded-full border text-[16px] font-bold ${RISK_STYLES[result.risk]}`}>
              {t("riskLabel")}: {t(`risk_${result.risk}`)}
            </span>
          )}
          {result.saved && (
            <span className="px-3 py-1 rounded-full bg-[#eef0f2] border border-[#d5dbe0] text-[14px] font-semibold text-[#3d4a52]">
              {t("savedExample", { date: savedDate })}
            </span>
          )}
          {result.language?.name && (
            <span className="text-[14px] text-[#4a5954]">
              {t("detectedLanguage", { language: result.language.name })}
            </span>
          )}
        </div>

        {result.mode === "full" && result.verdict === "true" && (
          <p className="rounded-2xl bg-[#fbf0dd] border border-[#ecd9b4] p-3 text-[16px] font-semibold text-[#5c3a0a] flex gap-2">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0">{t("trueCaveat")}</span>
          </p>
        )}

        {hasText(result.explanation) && (
          <Block heading={t("explanationHeading")}>
            <p>{result.explanation}</p>
          </Block>
        )}
        {hasText(result.whyPeopleBelieve) && (
          <Block heading={t("whyHeading")}>
            <p>{result.whyPeopleBelieve}</p>
          </Block>
        )}
        {result.whatToDo.length > 0 && (
          <Block heading={t("whatToDoHeading")}>
            <ul className="list-disc pl-5 space-y-1">
              {result.whatToDo.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </Block>
        )}
        {hasText(result.whenToSeeDoctor) && (
          <Block heading={t("doctorHeading")}>
            <p>{result.whenToSeeDoctor}</p>
          </Block>
        )}

        {result.cards.length > 0 && (
          <Block heading={t("cardsHeading")}>
            <ul className="space-y-2">
              {result.cards.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-2">
                  <span>{c.myth}</span>
                  <a href={c.href} className="source-pill">
                    <span>{t("openCard")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {canShare && (
          <ShareButton
            fileName="mythfix-check"
            labels={shareLabels}
            data={{
              verdict: result.verdict,
              claim,
              fact: result.explanation,
              whatToDo: result.whatToDo,
              sourceNames: sources.map((s) => s.label),
            }}
          />
        )}

        {sources.length > 0 && (
          <Block heading={t("sourcesHeading")}>
            <div className="flex flex-wrap gap-2">
              {sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="source-pill">
                  <span>{s.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </Block>
        )}
      </div>

      <div className="surface-card p-5 sm:p-7 space-y-3">
        <h3 className="text-[20px] font-semibold text-[#152420]">{t("factChecksHeading")}</h3>
        {result.factCheckStatus === "unavailable" && (
          <p className="text-[16px] text-[#4a5954]">{t("factChecksUnavailable")}</p>
        )}
        {result.factCheckStatus !== "unavailable" && factChecks.length === 0 && (
          <p className="text-[16px] text-[#4a5954]">{t("noFactChecks")}</p>
        )}
        {factChecks.length > 0 && (
          <ul className="space-y-3">
            {factChecks.map((f) => (
              <li key={f.url} className="rounded-2xl border border-[#ece6da] bg-[#faf8f3] p-4 space-y-1 text-[16px] text-[#152420]">
                <p>
                  <span className="font-semibold">{t("factCheckClaim")}:</span> {f.claim}
                </p>
                <p>
                  <span className="font-semibold">{t("factCheckPublisher")}:</span> {f.publisher}
                </p>
                {f.rating && (
                  <p>
                    <span className="font-semibold">{t("factCheckRating")}:</span> {f.rating}
                  </p>
                )}
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="source-pill mt-1">
                  <span>{t("factCheckLink")}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-[14px] text-[#4a5954]">
        <strong>{t("disclaimer")}</strong> {t("credit")}
      </p>
    </section>
  );
}

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h3 className="text-[18px] font-semibold text-[#152420]">{heading}</h3>
      <div className="text-[17px] text-[#2f3d39] leading-relaxed">{children}</div>
    </div>
  );
}
