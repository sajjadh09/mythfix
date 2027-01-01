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
      <RumourChecker savedExamples={getSavedExamples(locale)} />
    </div>
  );
}
