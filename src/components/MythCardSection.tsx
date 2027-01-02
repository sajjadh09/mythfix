import { getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import type { MythCardSet } from "@/lib/types";
import { MythCard } from "@/components/MythCard";
import { ShowMore } from "@/components/ui/ShowMore";

const AFRICA_CHECK_REPORTS_URL =
  "https://africacheck.org/what-we-do/fact-checking-research";
const CC_BY_SA_URL = "https://creativecommons.org/licenses/by-sa/4.0/";

export async function MythCardSection({
  set,
  headingLevel = 2,
  limit,
}: {
  set: MythCardSet;
  headingLevel?: 2 | 3;
  /** Show only this many cards, with "Show more" for the rest. */
  limit?: number;
}) {
  const t = await getTranslations("mythCards");
  const ts = await getTranslations("share");
  const tc = await getTranslations("common");
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const headingId = `myth-cards-${set.id}-heading`;

  const labels = {
    myth: t("mythLabel"),
    fact: t("factLabel"),
    harm: t("harmLabel"),
    whatToDo: t("whatToDoLabel"),
    localNames: t("localNamesLabel"),
    factSources: t("factSourcesLabel"),
    reportedIn: t("reportedInLabel"),
    readMore: tc("readMore"),
    showLess: tc("showLess"),
    share: {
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
      claim: t("mythLabel"),
      fact: t("factLabel"),
      whatToDo: t("whatToDoLabel"),
      source: ts("source"),
      notMedicalAdvice: ts("notMedicalAdvice"),
      trueCaveat: ts("trueCaveat"),
    },
  };

  return (
    <section
      id={`myth-cards-${set.id}`}
      aria-labelledby={headingId}
      className="min-w-0"
    >
      <div className="mb-6 sm:mb-8 max-w-2xl">
        <Heading
          id={headingId}
          className="text-[26px] sm:text-[32px] font-bold leading-tight text-[#152420]"
        >
          {set.title}
        </Heading>
        <p className="text-[17px] text-[#4a5954] mt-2 leading-relaxed">
          {set.intro}
        </p>
      </div>

      {/* One column on phones, two from md up, three on wide screens when limited */}
      {limit ? (
        <ShowMore
          initial={limit}
          label={tc("showMore")}
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 items-start md:max-lg:[&[data-open=false]>*:nth-child(3)]:hidden"
        >
          {set.cards.map((card) => (
            <MythCard key={card.id} card={card} labels={labels} />
          ))}
        </ShowMore>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 items-start">
          {set.cards.map((card) => (
            <MythCard key={card.id} card={card} labels={labels} />
          ))}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-[#e6e0d5] bg-[#f8f5ee] p-4 sm:p-5 text-[14px] leading-relaxed text-[#4a5954] space-y-2">
        <p className="max-w-[75ch]">{t("creditText")}</p>
        <p className="flex flex-wrap gap-2">
          <a
            href={AFRICA_CHECK_REPORTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="source-pill"
          >
            <span>{t("creditReportsLink")}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
          <a
            href={CC_BY_SA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="source-pill"
          >
            <span>CC BY-SA 4.0</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </p>
        <p className="text-[13px] text-[#667570] max-w-[75ch]">{t("disclaimer")}</p>
      </div>
    </section>
  );
}
