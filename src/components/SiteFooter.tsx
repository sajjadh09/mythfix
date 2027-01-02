import { getTranslations } from "next-intl/server";
import { BookOpenCheck, HeartHandshake } from "lucide-react";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const brand = await getTranslations("brand");

  return (
    <footer className="mt-12 border-t border-[#e6e0d5] bg-[#f4f0e7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#0e6359] text-white flex items-center justify-center">
              <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-xl font-bold text-[#152420]">
              {brand("name")}
            </span>
          </Link>
          <p className="text-[15px] text-[#4a5954] max-w-xl leading-relaxed">
            {t("mission")}
          </p>
          <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#152420]">
            <HeartHandshake
              className="w-4 h-4 text-[#0e6359]"
              aria-hidden="true"
            />
            {t("teamLabel")}: {t("teamName")}
          </p>
        </div>

        <div className="space-y-3 text-[14px] text-[#4a5954] leading-relaxed">
          <p className="font-medium text-[#152420]">{t("sourcesNote")}</p>
          <p>{t("disclaimer")}</p>
          <nav aria-label={t("links.label")}>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-1">
              <li>
                <Link
                  href="/why"
                  className="inline-flex items-center min-h-[44px] font-semibold text-[#0e6359] hover:underline"
                >
                  {t("links.why")}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center min-h-[44px] font-semibold text-[#0e6359] hover:underline"
                >
                  {t("links.about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/saved"
                  className="inline-flex items-center min-h-[44px] font-semibold text-[#0e6359] hover:underline"
                >
                  {t("links.saved")}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
