import { getTranslations } from "next-intl/server";
import { BookOpenCheck, Bookmark, Languages, SearchCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { HeaderShell } from "./ui/HeaderShell";

export async function SiteHeader() {
  const t = await getTranslations();
  const showNotice = t("translationNotice.show") === "true";

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t("nav.skipToContent")}
      </a>
      <HeaderShell>
        {/* One 64px row on every screen. Phones: logo, checker icon + short
            label, language code. The brand name and the checker label drop
            out (container queries in em) when large text leaves no room. */}
        <div className="@container max-w-6xl mx-auto px-3 sm:px-6">
          <div className="h-16 flex items-center gap-2 sm:gap-4">
            <Link
              href="/"
              id="brand-home-link"
              aria-label={t("brand.name")}
              className="flex items-center gap-2 min-w-0 min-h-[44px] shrink-0 group"
            >
              <span className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#0e6359] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0a4a42] transition-colors">
                <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="hidden @min-[19em]:flex flex-col leading-tight min-w-0" aria-hidden="true">
                <span className="font-serif text-[19px] sm:text-[21px] font-bold tracking-tight text-[#152420] whitespace-nowrap">
                  {t("brand.name")}
                </span>
                <span className="hidden lg:block text-[12px] text-[#4a5954] font-medium whitespace-nowrap">
                  {t("brand.tagline")}
                </span>
              </span>
            </Link>

            <nav
              aria-label={t("nav.primaryNav")}
              className="ml-auto min-w-0 flex items-center gap-1 lg:gap-2"
            >
              <Link
                href="/check"
                aria-label={t("checker.navChecker")}
                className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] justify-center px-2 md:px-3 rounded-full text-[15px] leading-tight font-semibold text-[#0e6359] hover:bg-[#e6f2ef] transition-colors"
              >
                <SearchCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="md:hidden" aria-hidden="true">
                  <span className="hidden @min-[11em]:inline whitespace-nowrap">{t("nav.checkShort")}</span>
                </span>
                <span className="hidden md:inline whitespace-nowrap" aria-hidden="true">
                  {t("checker.navChecker")}
                </span>
              </Link>
              <Link
                href="/#categories"
                className="hidden lg:inline-flex items-center min-h-[44px] px-3 rounded-full text-[15px] font-medium text-[#4a5954] hover:text-[#0e6359] hover:bg-[#f2efe7] transition-colors whitespace-nowrap"
              >
                {t("nav.categories")}
              </Link>
              <Link
                href="/saved"
                className="hidden lg:inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full text-[15px] font-medium text-[#4a5954] hover:text-[#0e6359] hover:bg-[#f2efe7] transition-colors whitespace-nowrap"
              >
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                {t("footer.links.saved")}
              </Link>
            </nav>

            <div className="shrink-0">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </HeaderShell>

      {/* Translation note: below the header, not sticky, so the header stays one row. */}
      {showNotice && (
        <div className="bg-[#f4f1e8] border-b border-[#e6e0d5] px-4 py-1.5">
          <p className="max-w-6xl mx-auto text-[12.5px] leading-snug text-[#4a5954] flex items-center justify-center gap-1.5 text-center">
            <Languages className="w-3.5 h-3.5 shrink-0 text-[#0e6359]" aria-hidden="true" />
            <span>{t("translationNotice.text")}</span>
          </p>
        </div>
      )}
    </>
  );
}
