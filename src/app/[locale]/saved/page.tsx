import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SavedPagesList } from "@/components/offline/OfflineBits";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "offline" });
  return { title: t("savedTitle"), robots: { index: false } };
}

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("offline");
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 space-y-6">
      <header className="space-y-3">
        <h1 className="text-[32px] sm:text-[40px] font-bold text-[#152420] leading-tight break-words">
          {t("savedTitle")}
        </h1>
        <p className="text-[18px] text-[#4a5954] leading-relaxed">{t("savedIntro")}</p>
      </header>
      <SavedPagesList />
    </div>
  );
}
