import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Languages, SearchCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function SiteHeader() {
  const t = await getTranslations();
  const showNotice = t("translationNotice.show") === "true";

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t("nav.skipToContent")}
      </a>
      <header className="sticky top-0 z-40 bg-[#faf8f3]/92 backdrop-blur-md border-b border-[#e6e0d5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            id="brand-home-link"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 group"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0e6359] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0a4a42] transition-colors">
              <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-[19px] sm:text-[21px] font-bold tracking-tight text-[#152420]">
                {t("brand.name")}
              </span>
              <span className="hidden sm:block text-[12px] text-[#4a5954] font-medium">
                {t("brand.tagline")}
              </span>
            </span>
          </Link>

          <nav
            aria-label={t("nav.primaryNav")}
            className="flex items-center justify-end gap-1.5 sm:gap-4 min-w-0"
          >
            <Link
              href="/check"
              className="inline-flex items-center gap-1.5 min-h-[44px] min-w-0 px-1.5 sm:px-3 text-[13px] sm:text-[15px] leading-tight font-semibold text-[#0e6359] hover:text-[#0a4a42] transition-colors"
            >
              <SearchCheck className="w-4 h-4 shrink-0 sm:hidden" aria-hidden="true" />
              <span className="max-w-[7.5rem] sm:max-w-none">{t("checker.navChecker")}</span>
            </Link>
            <Link
              href="/#categories"
              className="hidden md:inline-flex items-center min-h-[44px] px-3 text-[15px] font-medium text-[#4a5954] hover:text-[#0e6359] transition-colors"
            >
              {t("nav.categories")}
            </Link>
            <LanguageSwitcher />
          </nav>
        </div>

        {showNotice && (
          <div className="bg-[#f4f1e8] border-t border-[#e6e0d5] px-4 py-1.5">
            <p className="max-w-6xl mx-auto text-[12.5px] leading-snug text-[#4a5954] flex items-center justify-center gap-1.5 text-center">
              <Languages className="w-3.5 h-3.5 shrink-0 text-[#0e6359]" aria-hidden="true" />
              <span>{t("translationNotice.text")}</span>
            </p>
          </div>
        )}
      </header>
    </>
  );
}
