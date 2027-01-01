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

export function RumourChecker() {
  const t = useTranslations("checker");
  const locale = useLocale();
  const [claim, setClaim] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const examples = [t("example1"), t("example2"), t("example3")];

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
    setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: trimmed, locale }),
      });
      const data = await res.json().catch(() => null);
      if (data?.ok) {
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
      setError(t("errorGeneric"));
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
            disabled={loading}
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
                  setResult(null);
                  setError(null);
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

      <div aria-live="polite">
        {error && (
          <p className="rounded-2xl bg-[#fbf0dd] border border-[#ecd9b4] p-4 text-[16px] text-[#5c3a0a]">
            {error}
          </p>
        )}
        {result && <ResultView result={result} />}
      </div>
    </div>
  );
}

function ResultView({ result }: { result: CheckResult }) {
  const t = useTranslations("checker");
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
          {result.language?.name && (
            <span className="text-[14px] text-[#4a5954]">
              {t("detectedLanguage", { language: result.language.name })}
            </span>
          )}
        </div>

        {result.explanation && (
          <Block heading={t("explanationHeading")}>
            <p>{result.explanation}</p>
          </Block>
        )}
        {result.whyPeopleBelieve && (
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
        {result.whenToSeeDoctor && (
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
