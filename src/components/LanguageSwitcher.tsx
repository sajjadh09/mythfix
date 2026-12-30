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
    <div className="relative inline-flex items-center">
      <Globe
        className="w-4 h-4 text-[#0e6359] absolute left-3 pointer-events-none"
        aria-hidden="true"
      />
      <label htmlFor="language-switcher" className="sr-only">
        {t("languageLabel")}
      </label>
      <select
        id="language-switcher"
        value={locale}
        onChange={(e) => handleChange(e.target.value)}
        aria-label={t("languageLabel")}
        className="min-h-[44px] pl-9 pr-8 py-2 rounded-full bg-white border border-[#dfd8cb] text-[15px] font-medium text-[#152420] cursor-pointer hover:border-[#0e6359] transition-colors appearance-none"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_INFO[code].nativeName} ({LOCALE_INFO[code].shortLabel})
          </option>
        ))}
      </select>
      <svg
        className="w-4 h-4 text-[#4a5954] absolute right-2.5 pointer-events-none"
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
