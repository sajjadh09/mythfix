import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Languages, MessageSquareText, Share2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { InfoSection, SourceLink } from "@/components/InfoBits";

// Counted from data/africa_check_nigeria_health_myths.json (182 rows, reports 1–4).
const AFRICA_CHECK_CLAIMS = 182;

// Run 1: data/eval_results/results.json (2027-01-01/02 WAT, seed 20270101, before the fix).
// Run 2: data/eval_results/run2/results.json (2027-01-02 WAT, seed 20270102, after commit f426264).
// Not re-run here.
const EVAL = {
  r1Agree: 9, r1Total: 50, r1Percent: 18, r1Unverified: 45, r1FalseTotal: 15, r1FalseToTrue: 0,
  r2Agree: 7, r2Total: 50, r2Percent: 14, r2Unverified: 39, r2FalseTotal: 5, r2FalseToTrue: 0,
  // confusion_label_by_verdict.misleading.true in run2/results.json
  r2MisleadingToTrue: 2,
};

const SOURCES = {
  africaCheck: "https://africacheck.org/what-we-do/fact-checking-research",
  unesco: "https://www.un.org/en/node/214628",
  infodemic: "https://www.who.int/health-topics/infodemic",
  evalMethod: "https://github.com/sajjadh09/mythfix/blob/main/data/eval_results/METHOD.md",
  review:
    "https://www.who.int/europe/news/item/01-09-2022-infodemics-and-misinformation-negatively-affect-people-s-health-behaviours--new-who-review-finds",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "why" });
  return { title: t("metaTitle"), description: t("intro") };
}

export default async function WhyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("why");
  const p = "text-[17px] text-[#33423d] leading-relaxed";

  const reach = [
    { icon: Share2, title: t("reachShareTitle"), text: t("reachShareText") },
    { icon: MessageSquareText, title: t("reachSimpleTitle"), text: t("reachSimpleText") },
    { icon: Languages, title: t("reachLanguagesTitle"), text: t("reachLanguagesText") },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 space-y-6">
      <header className="space-y-3">
        <h1 className="text-[32px] sm:text-[40px] font-bold text-[#152420] leading-tight break-words">
          {t("title")}
        </h1>
        <p className="text-[18px] text-[#4a5954] leading-relaxed">{t("intro")}</p>
      </header>

      <InfoSection id="why-claims" title={t("claimsTitle", { count: AFRICA_CHECK_CLAIMS })}>
        <p className={p}>{t("claimsText", { count: AFRICA_CHECK_CLAIMS })}</p>
        <SourceLink href={SOURCES.africaCheck} label={t("claimsSource")} />
      </InfoSection>

      <InfoSection id="why-language" title={t("languageTitle")}>
        <p className={p}>{t("languageText")}</p>
        <SourceLink href={SOURCES.unesco} label={t("languageSource")} />
      </InfoSection>

      <InfoSection id="why-infodemic" title={t("infodemicTitle")}>
        <p className={p}>{t("infodemicText")}</p>
        <SourceLink href={SOURCES.infodemic} label={t("infodemicSource")} />
      </InfoSection>

      <InfoSection id="why-social" title={t("socialTitle")}>
        <p className={p}>{t("socialText")}</p>
        <SourceLink href={SOURCES.review} label={t("socialSource")} />
      </InfoSection>

      <InfoSection id="why-eval" title={t("evalTitle")}>
        <p className={p}>{t("evalRun1", EVAL)}</p>
        <p className={p}>{t("evalChanged")}</p>
        <p className={p}>{t("evalRun2", EVAL)}</p>
        <p className={`${p} font-semibold`}>{t("evalCaution")}</p>
        <p className={p}>{t("evalMisleadingTrue", EVAL)}</p>
        <p className={p}>{t("evalLimits", EVAL)}</p>
        <SourceLink href={SOURCES.evalMethod} label={t("evalSource")} />
      </InfoSection>

      <InfoSection id="why-reach" title={t("reachTitle")}>
        <ul className="space-y-4">
          {reach.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-[#e6f2ef] text-[#0e6359] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[17px] font-bold text-[#152420]">{title}</span>
                <span className={`block ${p}`}>{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </InfoSection>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/check"
          className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#0e6359] text-white font-semibold hover:bg-[#0a4a42] transition-colors"
        >
          {t("ctaCheck")}
        </Link>
        <Link
          href="/about"
          className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full border border-[#0e6359] text-[#0e6359] font-semibold hover:bg-[#e6f2ef] transition-colors"
        >
          {t("ctaAbout")}
        </Link>
      </div>
    </div>
  );
}
