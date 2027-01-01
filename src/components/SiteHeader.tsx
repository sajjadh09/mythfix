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
        {/* Phones: row 1 = logo + language, row 2 = Rumour Checker link.
            From sm up everything sits on one 72px row. */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-x-3 sm:gap-x-4 sm:flex-nowrap sm:h-[72px]">
          <Link
            href="/"
            id="brand-home-link"
            className="order-1 flex items-center gap-2 sm:gap-2.5 min-w-0 min-h-[56px] group"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#0e6359] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0a4a42] transition-colors">
              <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight min-w-0">
              <span className="font-serif text-[20px] sm:text-[21px] font-bold tracking-tight text-[#152420]">
                {t("brand.name")}
              </span>
              <span className="hidden lg:block text-[12px] text-[#4a5954] font-medium">
                {t("brand.tagline")}
              </span>
            </span>
          </Link>

          <div className="order-2 sm:order-3 shrink-0">
            <LanguageSwitcher />
          </div>

          <nav
            aria-label={t("nav.primaryNav")}
            className="order-3 sm:order-2 basis-full sm:basis-auto sm:ml-auto min-w-0 flex items-center gap-1 sm:gap-4 border-t border-[#ece6da] sm:border-0 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            <Link
              href="/check"
              className="inline-flex items-center gap-2 min-h-[44px] min-w-0 py-1.5 sm:px-3 text-[15px] leading-snug font-semibold text-[#0e6359] hover:text-[#0a4a42] transition-colors"
            >
              <SearchCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{t("checker.navChecker")}</span>
            </Link>
            <Link
              href="/#categories"
              className="hidden md:inline-flex items-center min-h-[44px] px-3 text-[15px] font-medium text-[#4a5954] hover:text-[#0e6359] transition-colors"
            >
              {t("nav.categories")}
            </Link>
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
