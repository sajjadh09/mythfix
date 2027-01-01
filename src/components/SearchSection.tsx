"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { CATEGORY_THEMES } from "@/lib/theme";
import type { SearchableTopic } from "@/lib/types";
import { normalizeSearch } from "@/lib/search";
import { CategoryIcon } from "./CategoryIcon";

interface SearchSectionProps {
  items: SearchableTopic[];
}

export function SearchSection({ items }: SearchSectionProps) {
  const t = useTranslations("home");
  const catT = useTranslations("category");
  const [query, setQuery] = useState("");

  const trimmed = normalizeSearch(query);

  const matches = useMemo(() => {
    if (!trimmed) return [];
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return items.filter((item) =>
      tokens.every((token) => item.searchText.includes(token))
    );
  }, [items, trimmed]);

  const suggestions = t.raw("searchSuggestions") as string[];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onSubmit={(e) => e.preventDefault()}
        role="search"
        aria-label={t("searchLabel")}
        className="relative"
      >
        <Search
          className="w-5 h-5 text-[#4a5954] absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="health-search-input" className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id="health-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          autoComplete="off"
          className="w-full min-h-[58px] pl-13 pr-14 rounded-2xl bg-white border border-[#d9d2c4] text-[17px] text-[#152420] placeholder:text-[#6e7c77] shadow-[0_6px_24px_-12px_rgba(21,36,32,0.18)] focus:border-[#0e6359] transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("searchClear")}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-[#4a5954] hover:bg-[#f2efe7] hover:text-[#152420] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </form>

      {!trimmed && (
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          {suggestions.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-3.5 py-1.5 rounded-full bg-white/80 border border-[#e6e0d5] text-[14px] font-medium text-[#4a5954] hover:border-[#0e6359] hover:text-[#0e6359] transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {trimmed && (
        <div
          className="mt-5 text-left"
          aria-live="polite"
          aria-atomic="false"
        >
          {matches.length > 0 ? (
            <div className="surface-card p-3 sm:p-4 space-y-2">
              <p className="px-2 pt-1 pb-2 text-[14px] font-semibold text-[#4a5954]">
                {t("searchResultsCount", { count: matches.length })}
              </p>
              <ul className="space-y-2">
                {matches.map((topic) => {
                  const theme = CATEGORY_THEMES[topic.colorTheme];
                  return (
                    <li key={`${topic.categorySlug}/${topic.slug}`}>
                      <Link
                        href={`/category/${topic.categorySlug}/${topic.slug}`}
                        className="group flex items-start gap-3.5 p-3.5 rounded-xl hover:bg-[#f7f4ed] transition-colors"
                      >
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                          style={{ backgroundColor: theme.bg, color: theme.ink }}
                        >
                          <CategoryIcon icon={topic.icon} className="w-5 h-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span className="font-serif text-[19px] font-semibold text-[#152420] group-hover:text-[#0e6359] transition-colors">
                              {topic.title}
                            </span>
                            <span className="text-[13px] font-medium text-[#667570]">
                              · {topic.categoryTitle}
                            </span>
                          </div>
                          <p className="text-[15px] text-[#4a5954] mt-0.5 line-clamp-2 leading-snug">
                            {topic.summary}
                          </p>
                          <span className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#667570]">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {catT("minutesRead", {
                              minutes: topic.readingTimeMinutes,
                            })}
                          </span>
                        </div>
                        <ArrowRight
                          className="w-5 h-5 text-[#667570] group-hover:text-[#0e6359] group-hover:translate-x-0.5 transition-all shrink-0 mt-2"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="surface-card p-6 text-center">
              <p className="font-serif text-[20px] font-semibold text-[#152420]">
                {t("searchNoResultsTitle")}
              </p>
              <p className="text-[15px] text-[#4a5954] mt-1">
                {t("searchNoResultsHint")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
