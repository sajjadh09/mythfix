"use client";

import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES, LOCALE_INFO, type Locale } from "@/lib/types";

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(nextLocale: string) {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale as Locale });
  }

  return (
    <div className="relative inline-flex items-center shrink-0 min-h-[44px] rounded-full bg-white border border-[#dfd8cb] hover:border-[#0e6359] has-[select:focus-visible]:ring-2 has-[select:focus-visible]:ring-[#0e6359] transition-colors">
      {/* Visible label: short code on phones, full name from sm up. The real
          <select> sits on top (transparent) so the native picker still opens. */}
      <span
        className="flex items-center gap-1.5 pl-2 pr-6 md:pl-3 md:pr-7 text-[14px] md:text-[15px] font-semibold text-[#152420] pointer-events-none"
        aria-hidden="true"
      >
        <Globe className="w-4 h-4 text-[#0e6359] shrink-0" />
        <span className="md:hidden">{LOCALE_INFO[locale].shortLabel}</span>
        <span className="hidden md:inline whitespace-nowrap">
          {LOCALE_INFO[locale].nativeName} ({LOCALE_INFO[locale].shortLabel})
        </span>
      </span>
      <label htmlFor="language-switcher" className="sr-only">
        {t("languageLabel")}
      </label>
      <select
        id="language-switcher"
        value={locale}
        onChange={(e) => handleChange(e.target.value)}
        aria-label={t("languageLabel")}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer appearance-none text-[16px]"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_INFO[code].nativeName} ({LOCALE_INFO[code].shortLabel})
          </option>
        ))}
      </select>
      <svg
        className="w-4 h-4 text-[#4a5954] absolute right-1.5 md:right-2.5 pointer-events-none"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
