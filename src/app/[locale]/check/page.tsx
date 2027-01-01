import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RumourChecker } from "@/components/RumourChecker";
import { getSavedExamples } from "@/lib/checker/examples";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checker" });
  return { title: t("metaTitle"), description: t("subtitle") };
}

export default async function CheckPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("checker");
  const saved = getSavedExamples(locale);
  // Formatted on the server (full date names in every language); some phone
  // browsers lack Uzbek, Hausa or Yoruba date names.
  let savedDateLabel = saved?.savedAt ?? "";
  if (saved?.savedAt) {
    try {
      savedDateLabel = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
        new Date(`${saved.savedAt}T00:00:00Z`)
      );
    } catch {
      /* keep the ISO date */
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 space-y-8">
      <header className="space-y-3">
        <p className="text-[13px] sm:text-[14px] font-semibold tracking-wide uppercase text-[#0e6359]">
          {t("eyebrow")}
        </p>
        <h1 className="text-[32px] sm:text-[42px] font-bold leading-[1.1] text-[#152420]">
          {t("title")}
        </h1>
        <p className="text-[18px] text-[#4a5954] leading-relaxed">{t("subtitle")}</p>
      </header>
      <RumourChecker savedExamples={saved} savedDateLabel={savedDateLabel} />
    </div>
  );
}
