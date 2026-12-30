import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function LocalizedNotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="surface-card p-8 sm:p-10 space-y-4">
        <h1 className="text-3xl font-bold text-[#152420]">{t("title")}</h1>
        <p className="text-[17px] text-[#4a5954] leading-relaxed">
          {t("description")}
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#0e6359] text-white font-semibold hover:bg-[#0a4a42] transition-colors"
        >
          {t("cta")}
        </Link>
      </div>
    </div>
  );
}
