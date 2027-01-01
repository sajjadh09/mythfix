import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Info } from "lucide-react";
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            id="brand-home-link"
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <span className="w-10 h-10 rounded-xl bg-[#0e6359] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0a4a42] transition-colors">
              <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-[21px] font-bold tracking-tight text-[#152420]">
                {t("brand.name")}
              </span>
              <span className="hidden sm:block text-[12px] text-[#4a5954] font-medium">
                {t("brand.tagline")}
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2 sm:gap-4"
          >
            <Link
              href="/check"
              className="inline-flex items-center min-h-[44px] px-3 text-[15px] font-semibold text-[#0e6359] hover:text-[#0a4a42] transition-colors"
            >
              {t("checker.navChecker")}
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
          <div className="bg-[#fcf2ea] border-t border-[#eedbc9] px-4 py-2">
            <p className="max-w-6xl mx-auto text-[14px] text-[#7a3c19] flex items-center justify-center gap-2 text-center">
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("translationNotice.text")}</span>
            </p>
          </div>
        )}
      </header>
    </>
  );
}
