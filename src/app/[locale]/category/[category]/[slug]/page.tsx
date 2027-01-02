import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SaveOfflineButton } from "@/components/offline/OfflineBits";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  getCategoryContent,
  getCategorySlugs,
  getTopic,
} from "@/lib/content";
import { CATEGORY_THEMES } from "@/lib/theme";
import { CategoryIcon } from "@/components/CategoryIcon";
import { BrainModelVisual } from "@/components/BrainModelVisual";
import { GoDeeperSection } from "@/components/GoDeeperSection";
import { ReadMore } from "@/components/ui/ReadMore";

export const dynamicParams = true;

export function generateStaticParams() {
  const params: { locale: string; category: string; slug: string }[] = [];
  for (const locale of routing.locales) {
    for (const categorySlug of getCategorySlugs(locale)) {
      const cat = getCategoryContent(locale, categorySlug);
      if (!cat) continue;
      for (const topic of cat.topics) {
        params.push({ locale, category: categorySlug, slug: topic.slug });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, category: categorySlug, slug } = await params;
  const result = getTopic(locale, categorySlug, slug);
  if (!result) {
    const t = await getTranslations({ locale, namespace: "topic" });
    return { title: t("metaFallback") };
  }
  return {
    title: result.topic.title,
    description: result.topic.summary,
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category: categorySlug, slug } = await params;
  setRequestLocale(locale);

  const result = getTopic(locale, categorySlug, slug);
  if (!result) {
    notFound();
  }

  const { category, topic } = result;
  const t = await getTranslations("topic");
  const tc = await getTranslations("common");
  const theme = CATEGORY_THEMES[category.colorTheme];
  const otherTopics = category.topics.filter((item) => item.slug !== topic.slug);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-10 space-y-8">
      {/* Breadcrumb / Back Link */}
      <div>
        <Link
          href={`/category/${category.slug}`}
          className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-semibold text-[#0e6359] hover:text-[#0a4a42] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t("backToCategory", { category: category.title })}</span>
        </Link>
      </div>

      {/* Topic Header */}
      <header className="space-y-4">
        <span
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[14px] font-semibold"
          style={{ backgroundColor: theme.bg, color: theme.ink }}
        >
          <CategoryIcon icon={category.icon} className="w-4 h-4" />
          {category.title}
        </span>

        <h1 className="text-[36px] sm:text-[46px] font-bold leading-[1.12] text-[#152420]">
          {topic.title}
        </h1>

        <p className="text-[19px] sm:text-[20px] text-[#4a5954] leading-relaxed">
          {topic.summary}
        </p>

        <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium text-[#667570]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" aria-hidden="true" />
            {t("minutesRead", { minutes: topic.readingTimeMinutes })}
          </span>
          <span>{t("lastReviewed", { date: topic.lastReviewed })}</span>
        </div>

        <SaveOfflineButton path={`/${locale}/category/${category.slug}/${topic.slug}`} title={topic.title} />
      </header>

      {/* Key Tips — Every tip linked to a trusted source */}
      <section aria-labelledby="tips-heading" className="space-y-5">
        <div>
          <h2
            id="tips-heading"
            className="text-[26px] sm:text-[30px] font-bold text-[#152420]"
          >
            {t("tipsHeading")}
          </h2>
          <p className="text-[16px] text-[#4a5954] mt-1">
            {t("tipsSubtitle")}
          </p>
        </div>

        <ul className="space-y-4">
          {topic.keyTips.map((tip, idx) => (
            <li
              key={idx}
              className="surface-card p-5 sm:p-6 flex items-start gap-4"
            >
              <span className="w-9 h-9 rounded-full bg-[#e6f2ef] text-[#0e6359] flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="space-y-2.5 flex-1">
                <p className="text-[17px] sm:text-[18px] text-[#1f2f2a] leading-relaxed">
                  {tip.text}
                </p>
                <a
                  href={tip.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-pill"
                >
                  <span>
                    {t("sourcePrefix")}: {tip.sourceLabel}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* When to See a Doctor */}
      <section
        aria-labelledby="doctor-heading"
        className="rounded-[1.5rem] bg-[#fcf2ea] border border-[#eed4be] p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#f4decb] text-[#8c3f1c] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2
            id="doctor-heading"
            className="text-[25px] sm:text-[28px] font-bold leading-tight text-[#152420]"
          >
            {topic.whenToSeeDoctor.heading ?? t("doctorHeading")}
          </h2>
        </div>

        <p className="text-[17px] text-[#3f2c21] leading-relaxed">
          {topic.whenToSeeDoctor.intro}
        </p>

        <ul className="space-y-2.5 pl-1">
          {topic.whenToSeeDoctor.signs.map((sign, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[17px] text-[#2f2018] leading-relaxed"
            >
              <span
                className="w-2 h-2 rounded-full bg-[#9e4720] mt-2.5 shrink-0"
                aria-hidden="true"
              />
              <span>{sign}</span>
            </li>
          ))}
        </ul>

        {topic.whenToSeeDoctor.urgentSigns &&
          topic.whenToSeeDoctor.urgentSigns.length > 0 && (
            <div className="rounded-2xl bg-[#fbe4dc] border border-[#eab8a6] p-5 space-y-3">
              {topic.whenToSeeDoctor.urgentHeading && (
                <p className="flex items-center gap-2 text-[18px] font-bold text-[#7a2410]">
                  <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{topic.whenToSeeDoctor.urgentHeading}</span>
                </p>
              )}
              <ul className="space-y-2 pl-1">
                {topic.whenToSeeDoctor.urgentSigns.map((sign, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-[17px] font-semibold text-[#5c1f0d] leading-relaxed"
                  >
                    <span
                      className="w-2 h-2 rounded-full bg-[#a8341a] mt-2.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
              {topic.whenToSeeDoctor.urgentSources &&
                topic.whenToSeeDoctor.urgentSources.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-2">
                    {topic.whenToSeeDoctor.urgentSources.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-pill"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
            </div>
          )}

        {topic.whenToSeeDoctor.urgentNote && (
          <p className="pt-2 text-[16px] font-semibold text-[#7a3314] leading-relaxed">
            {topic.whenToSeeDoctor.urgentNote}
          </p>
        )}

        {topic.whenToSeeDoctor.helpLinks &&
          topic.whenToSeeDoctor.helpLinks.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-2">
              {topic.whenToSeeDoctor.helpLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-pill"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
      </section>

      {/* Details behind "Read more": the full explanation, myths vs facts,
          and the research section. Key points, the doctor box and Save for
          offline stay visible above. */}
      <ReadMore
        title={`${t("explanationHeading")} · ${t("mythsHeading")}`}
        more={tc("readMore")}
        less={tc("showLess")}
        className="surface-card px-5 sm:px-6 py-3"
      >
        <div className="space-y-10 pb-4">
      {/* Simple Explanation */}
      <section aria-labelledby="explanation-heading" className="space-y-4">
        <h2
          id="explanation-heading"
          className="text-[26px] sm:text-[30px] font-bold text-[#152420]"
        >
          {t("explanationHeading")}
        </h2>
        <div className="space-y-4 text-[18px] text-[#22322d] leading-[1.75]">
          {topic.simpleExplanation.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* Optional Interactive 3-Part Brain Model (for Eating and the Mind).
          When the topic has a "Go deeper" section, the model is shown inside it instead. */}
      {topic.brainModel && !topic.goDeeper && (
        <BrainModelVisual
          model={topic.brainModel}
          everydayLabel={t("brainEveryday")}
          bingeLabel={t("brainInBinge")}
        />
      )}

      {/* Myths vs Facts */}
      <section aria-labelledby="myths-heading" className="space-y-5">
        <div>
          <h2
            id="myths-heading"
            className="text-[26px] sm:text-[30px] font-bold text-[#152420]"
          >
            {t("mythsHeading")}
          </h2>
          <p className="text-[16px] text-[#4a5954] mt-1">
            {t("mythsSubtitle")}
          </p>
        </div>

        <div className="space-y-4">
          {topic.mythsVsFacts.map((item, idx) => (
            <div
              key={idx}
              className="surface-card overflow-hidden grid md:grid-cols-2"
            >
              <div className="p-5 sm:p-6 bg-[#fbeee9]/75 border-b md:border-b-0 md:border-r border-[#f1d8d0] space-y-2">
                <p className="inline-flex items-center gap-1.5 text-[14px] font-bold uppercase tracking-wide text-[#9e3927]">
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  {t("mythLabel")}
                </p>
                <p className="text-[17px] font-medium text-[#2c1e1b] leading-relaxed">
                  &ldquo;{item.myth}&rdquo;
                </p>
              </div>

              <div className="p-5 sm:p-6 bg-[#e9f5ee]/65 space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-[14px] font-bold uppercase tracking-wide text-[#165f44]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {t("factLabel")}
                </p>
                <p className="text-[17px] text-[#182e25] leading-relaxed">
                  {item.fact}
                </p>
                {item.sourceUrl && item.sourceLabel && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#165f44] hover:underline pt-0.5"
                  >
                    <span>{item.sourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Optional "Go deeper" research section, closed by default */}
      {topic.goDeeper && (
        <GoDeeperSection
          section={topic.goDeeper}
          sourcePrefix={t("sourcePrefix")}
        >
          {topic.brainModel && (
            <BrainModelVisual
              model={topic.brainModel}
              everydayLabel={t("brainEveryday")}
              bingeLabel={t("brainInBinge")}
            />
          )}
        </GoDeeperSection>
      )}

        </div>
      </ReadMore>

      {/* Sources */}
      <section aria-labelledby="sources-heading" className="space-y-4">
        <div>
          <h2
            id="sources-heading"
            className="text-[24px] sm:text-[26px] font-bold text-[#152420] flex items-center gap-2.5"
          >
            <ShieldCheck
              className="w-6 h-6 text-[#0e6359]"
              aria-hidden="true"
            />
            {t("sourcesHeading")}
          </h2>
          <p className="text-[15px] text-[#4a5954] mt-1">
            {t("sourcesSubtitle")}
          </p>
        </div>

        <ul className="surface-card divide-y divide-[#eee9de]">
          {topic.sources.map((source) => (
            <li key={source.id}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#f7f4ed] transition-colors group"
              >
                <div>
                  <p className="text-[17px] font-semibold text-[#0e6359] group-hover:underline">
                    {source.label}
                  </p>
                  <p className="text-[14px] text-[#4a5954]">
                    {source.organization}
                  </p>
                </div>
                <ExternalLink
                  className="w-5 h-5 text-[#667570] group-hover:text-[#0e6359] shrink-0"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* More in Category */}
      {otherTopics.length > 0 && (
        <section
          aria-labelledby="more-topics-heading"
          className="pt-6 border-t border-[#e6e0d5] space-y-4"
        >
          <h2
            id="more-topics-heading"
            className="text-[22px] font-semibold text-[#152420]"
          >
            {t("moreInCategory", { category: category.title })}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {otherTopics.map((other) => (
              <Link
                key={other.slug}
                href={`/category/${category.slug}/${other.slug}`}
                className="interactive-card group p-5 flex items-center justify-between gap-4 min-w-0"
              >
                <div className="min-w-0">
                  <p className="font-serif text-[20px] font-semibold text-[#152420] group-hover:text-[#0e6359] transition-colors">
                    {other.title}
                  </p>
                  <p className="text-[14px] text-[#4a5954] line-clamp-2 mt-1">
                    {other.summary}
                  </p>
                </div>
                <ArrowRight
                  className="w-5 h-5 text-[#667570] group-hover:text-[#0e6359] shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
