import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Languages,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  getAllCategories,
  getFeaturedTopic,
  getMythCardSet,
  getSearchIndex,
} from "@/lib/content";
import { CATEGORY_THEMES } from "@/lib/theme";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SearchSection } from "@/components/SearchSection";
import { MythCardSection } from "@/components/MythCardSection";

const FEATURED_CHIP_STYLES: Record<"notice" | "enjoy" | "stop", string> = {
  notice: "text-[#8f5810] border-[#ecd9b4]",
  enjoy: "text-[#963b52] border-[#edd0d7]",
  stop: "text-[#0e6359] border-[#c7e1dc]",
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const tc = await getTranslations("checker");
  const categories = getAllCategories(locale);
  const searchIndex = getSearchIndex(locale);
  const featured = getFeaturedTopic(locale);
  const prevention = getMythCardSet(locale, "prevention");

  return (
    <div className="pb-8">
      {/* Hero + Search */}
      <section className="relative overflow-hidden border-b border-[#ece6da] bg-gradient-to-b from-[#f3efe5] via-[#faf8f3] to-[#faf8f3]">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#e0f0ec]/70 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#f8ecd7]/65 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 text-center">
          <p className="text-[13px] sm:text-[14px] font-semibold tracking-wide uppercase text-[#0e6359] mb-4">
            {t("heroEyebrow")}
          </p>
          <h1 className="text-[36px] sm:text-[48px] md:text-[54px] font-bold leading-[1.1] text-[#152420] mb-5">
            {t("heroTitle")}
          </h1>
          <p className="text-[18px] sm:text-[20px] text-[#4a5954] leading-relaxed max-w-2xl mx-auto mb-8">
            {t("heroSubtitle")}
          </p>

          <div className="mb-10 flex flex-col items-center gap-3">
            <Link
              href="/check"
              id="rumour-checker-cta"
              className="inline-flex items-center justify-center gap-3 min-h-[64px] px-9 rounded-full bg-[#0e6359] text-white text-[19px] sm:text-[21px] font-bold shadow-md hover:bg-[#0a4a42] transition-colors"
            >
              <SearchCheck className="w-6 h-6" aria-hidden="true" />
              <span>{tc("homeCta")}</span>
            </Link>
            <p className="text-[15px] text-[#4a5954] max-w-md">
              <span className="font-semibold text-[#152420]">{tc("homeCtaTitle")}</span>{" "}
              {tc("homeCtaText")}
            </p>
          </div>

          <SearchSection items={searchIndex} />
        </div>
      </section>

      {/* Prevention myth cards */}
      {prevention && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16">
          <MythCardSection set={prevention} />
        </div>
      )}

      {/* Categories Grid */}
      <section
        id="categories"
        aria-labelledby="categories-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16"
      >
        <div className="mb-8 sm:mb-10 max-w-2xl">
          <h2
            id="categories-heading"
            className="text-[28px] sm:text-[34px] font-bold leading-tight text-[#152420]"
          >
            {t("categoriesHeading")}
          </h2>
          <p className="text-[17px] text-[#4a5954] mt-2">
            {t("categoriesSubtitle")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const theme = CATEGORY_THEMES[category.colorTheme];
            return (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                id={`category-card-${category.slug}`}
                className="interactive-card group p-6 flex flex-col h-full"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <span
                    className="w-13 h-13 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: theme.bg, color: theme.ink }}
                  >
                    <CategoryIcon icon={category.icon} className="w-6 h-6" />
                  </span>
                  <span className="text-[13px] font-semibold px-3 py-1 rounded-full bg-[#f4f0e7] text-[#4a5954]">
                    {t("topicCount", { count: category.topics.length })}
                  </span>
                </div>

                <h3 className="text-[23px] font-semibold text-[#152420] group-hover:text-[#0e6359] transition-colors mb-2">
                  {category.title}
                </h3>
                <p className="text-[16px] text-[#4a5954] leading-relaxed flex-1">
                  {category.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#f0ece3] flex items-center justify-between text-[15px] font-semibold text-[#0e6359]">
                  <span>{category.topics[0]?.title ?? category.title}</span>
                  <ArrowRight
                    className="w-5 h-5 shrink-0 ml-2 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Guide: Eating and the Mind */}
      {featured && (
        <section
          aria-labelledby="featured-guide-heading"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16"
        >
          <div className="rounded-[1.75rem] bg-[#fdf6e9] border border-[#eedec0] p-7 sm:p-10 grid gap-6 md:grid-cols-[1.5fr_auto] md:items-center">
            <div className="space-y-3">
              <p className="text-[13px] font-semibold uppercase tracking-wide text-[#8f5810]">
                {t("featuredEyebrow")}
              </p>
              <h2
                id="featured-guide-heading"
                className="text-[28px] sm:text-[34px] font-bold leading-tight text-[#152420]"
              >
                {featured.topic.title}
              </h2>
              <p className="text-[17px] text-[#423d33] leading-relaxed max-w-2xl">
                {featured.topic.summary}
              </p>
              {featured.topic.brainModel && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {featured.topic.brainModel.parts.map((part) => (
                    <span
                      key={part.id}
                      className={`px-3 py-1 rounded-full bg-white text-[14px] font-semibold border ${FEATURED_CHIP_STYLES[part.id]}`}
                    >
                      {part.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <Link
              href={`/category/${featured.category.slug}/${featured.topic.slug}`}
              id="featured-topic-cta"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full bg-[#0e6359] text-white text-[16px] font-semibold hover:bg-[#0a4a42] transition-colors shrink-0"
            >
              <span>{t("featuredCta")}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Trust Pillars */}
      <section
        aria-labelledby="trust-heading"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16"
      >
        <h2
          id="trust-heading"
          className="text-[26px] sm:text-[30px] font-bold text-[#152420] mb-6"
        >
          {t("trustHeading")}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="surface-card p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#e6f2ef] text-[#0e6359] flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-[21px] font-semibold text-[#152420]">
              {t("trustPoint1Title")}
            </h3>
            <p className="text-[16px] text-[#4a5954] leading-relaxed">
              {t("trustPoint1Text")}
            </p>
          </div>

          <div className="surface-card p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#e9f5ee] text-[#165f44] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-[21px] font-semibold text-[#152420]">
              {t("trustPoint2Title")}
            </h3>
            <p className="text-[16px] text-[#4a5954] leading-relaxed">
              {t("trustPoint2Text")}
            </p>
            <a
              href="https://www.who.int/health-topics"
              target="_blank"
              rel="noopener noreferrer"
              className="source-pill mt-1"
            >
              <span>{t("whoTopicsLink")}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="surface-card p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#fbf0dd] text-[#8f5810] flex items-center justify-center">
              <Languages className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-[21px] font-semibold text-[#152420]">
              {t("trustPoint3Title")}
            </h3>
            <p className="text-[16px] text-[#4a5954] leading-relaxed">
              {t("trustPoint3Text")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
