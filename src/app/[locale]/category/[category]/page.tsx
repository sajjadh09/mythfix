import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  getCategoryContent,
  getCategorySlugs,
  getMythCardSet,
} from "@/lib/content";
import { CATEGORY_THEMES } from "@/lib/theme";
import { CategoryIcon } from "@/components/CategoryIcon";
import { MythCardSection } from "@/components/MythCardSection";

export const dynamicParams = true;

export function generateStaticParams() {
  const params: { locale: string; category: string }[] = [];
  for (const locale of routing.locales) {
    for (const category of getCategorySlugs(locale)) {
      params.push({ locale, category });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category: categorySlug } = await params;
  const category = getCategoryContent(locale, categorySlug);
  if (!category) return { title: "Category" };
  return {
    title: category.title,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: categorySlug } = await params;
  setRequestLocale(locale);

  const category = getCategoryContent(locale, categorySlug);
  if (!category) {
    notFound();
  }

  const t = await getTranslations("category");
  const theme = CATEGORY_THEMES[category.colorTheme];
  const mythCards = getMythCardSet(locale, category.slug);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-semibold text-[#0e6359] hover:text-[#0a4a42] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t("backHome")}</span>
      </Link>

      {/* Category Header */}
      <header
        className="rounded-[1.75rem] p-7 sm:p-10 mb-10 border border-[#e6e0d5]"
        style={{ backgroundColor: theme.softBg }}
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
          style={{ backgroundColor: theme.bg, color: theme.ink }}
        >
          <CategoryIcon icon={category.icon} className="w-7 h-7" />
        </div>
        <h1 className="text-[34px] sm:text-[42px] font-bold leading-tight text-[#152420] mb-3">
          {category.title}
        </h1>
        <p className="text-[18px] text-[#3d4d48] leading-relaxed max-w-2xl">
          {category.description}
        </p>
      </header>

      {/* Topic List */}
      <section aria-labelledby="topics-list-heading">
        <h2
          id="topics-list-heading"
          className="text-[24px] sm:text-[26px] font-semibold text-[#152420] mb-5"
        >
          {t("topicsHeading", { category: category.title })}
        </h2>

        {category.topics.length === 0 ? (
          <div className="surface-card p-8 text-center text-[#4a5954]">
            {t("emptyState")}
          </div>
        ) : (
          <ul className="space-y-4">
            {category.topics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  href={`/category/${category.slug}/${topic.slug}`}
                  id={`topic-card-${topic.slug}`}
                  className="interactive-card group p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5 flex-1">
                    <h3 className="text-[24px] sm:text-[26px] font-semibold text-[#152420] group-hover:text-[#0e6359] transition-colors">
                      {topic.title}
                    </h3>
                    <p className="text-[17px] text-[#4a5954] leading-relaxed">
                      {topic.summary}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] font-medium text-[#667570]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        {t("minutesRead", {
                          minutes: topic.readingTimeMinutes,
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#165f44]">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        {topic.sources.length}{" "}
                        {topic.sources.length === 1 ? "source" : "sources"}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full bg-[#e6f2ef] text-[#0e6359] font-semibold text-[15px] group-hover:bg-[#0e6359] group-hover:text-white transition-colors shrink-0 self-start sm:self-center">
                    <span>{t("readTopic")}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Myth cards for this category (e.g. Food myths under Nutrition) */}
      {mythCards && (
        <div className="pt-12 sm:pt-14">
          <MythCardSection set={mythCards} />
        </div>
      )}
    </div>
  );
}
