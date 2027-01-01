import fs from "node:fs";
import path from "node:path";
import type {
  CategoryContent,
  Locale,
  MythCardSet,
  SearchableTopic,
  Topic,
} from "./types";
import { LOCALES } from "./types";
import { normalizeSearch } from "./search";

const CONTENT_ROOT = path.join(process.cwd(), "content");
const SAFE_SEGMENT = /^[a-z0-9-]+$/;

function isValidLocale(locale: string): locale is Locale {
  return (LOCALES as readonly string[]).includes(locale);
}

function readJsonFile<T>(filePath: string): T | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getCategorySlugs(locale: string): string[] {
  const safeLocale = isValidLocale(locale) ? locale : "en";
  const dirPath = path.join(CONTENT_ROOT, safeLocale);
  const fallbackPath = path.join(CONTENT_ROOT, "en");

  const targetDir = fs.existsSync(dirPath) ? dirPath : fallbackPath;
  if (!fs.existsSync(targetDir)) return [];

  return fs
    .readdirSync(targetDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => file.replace(/\.json$/, ""))
    .filter((slug) => SAFE_SEGMENT.test(slug));
}

export function getCategoryContent(
  locale: string,
  categorySlug: string
): CategoryContent | null {
  if (!SAFE_SEGMENT.test(categorySlug)) return null;
  const safeLocale = isValidLocale(locale) ? locale : "en";

  const localizedPath = path.join(
    CONTENT_ROOT,
    safeLocale,
    `${categorySlug}.json`
  );
  const localized = readJsonFile<CategoryContent>(localizedPath);
  if (localized) return localized;

  if (safeLocale !== "en") {
    const fallbackPath = path.join(CONTENT_ROOT, "en", `${categorySlug}.json`);
    return readJsonFile<CategoryContent>(fallbackPath);
  }

  return null;
}

export function getAllCategories(locale: string): CategoryContent[] {
  const slugs = getCategorySlugs(locale);
  const categories = slugs
    .map((slug) => getCategoryContent(locale, slug))
    .filter((cat): cat is CategoryContent => cat !== null);

  return categories.sort((a, b) => a.order - b.order);
}

export function getTopic(
  locale: string,
  categorySlug: string,
  topicSlug: string
): { category: CategoryContent; topic: Topic } | null {
  if (!SAFE_SEGMENT.test(topicSlug)) return null;
  const category = getCategoryContent(locale, categorySlug);
  if (!category) return null;

  const topic = category.topics.find((t) => t.slug === topicSlug);
  if (!topic) return null;

  return { category, topic };
}

export function getFeaturedTopic(
  locale: string
): { category: CategoryContent; topic: Topic } | null {
  const categories = getAllCategories(locale);
  for (const category of categories) {
    const featured = category.topics.find((t) => t.featured);
    if (featured) return { category, topic: featured };
  }
  return null;
}

export function getSearchIndex(locale: string): SearchableTopic[] {
  const categories = getAllCategories(locale);
  const results: SearchableTopic[] = [];

  for (const category of categories) {
    for (const topic of category.topics) {
      const mythText = topic.mythsVsFacts
        .map((m) => `${m.myth} ${m.fact}`)
        .join(" ");
      const tipText = topic.keyTips.map((t) => t.text).join(" ");
      const explanationText = topic.simpleExplanation.join(" ");
      const brainText = topic.brainModel
        ? `${topic.brainModel.title} ${topic.brainModel.intro} ${topic.brainModel.parts
            .map((p) => `${p.title} ${p.subtitle} ${p.everydayRole} ${p.inBingeEating}`)
            .join(" ")}`
        : "";
      const deeperText = topic.goDeeper
        ? `${topic.goDeeper.title} ${topic.goDeeper.intro} ${topic.goDeeper.points
            .map((p) => `${p.heading} ${p.text}`)
            .join(" ")}`
        : "";

      results.push({
        categorySlug: category.slug,
        categoryTitle: category.title,
        slug: topic.slug,
        title: topic.title,
        summary: topic.summary,
        readingTimeMinutes: topic.readingTimeMinutes,
        icon: category.icon,
        colorTheme: category.colorTheme,
        searchText: normalizeSearch(
          [
            category.title,
            topic.title,
            topic.summary,
            explanationText,
            tipText,
            mythText,
            brainText,
            deeperText,
          ].join(" ")
        ),
      });
    }
  }

  return results;
}

/**
 * Myth card sets live in /content/<locale>/cards/<setId>.json.
 * "prevention" is shown on the home page; a set named after a category slug
 * (e.g. "nutrition") is shown on that category page. Falls back to English.
 */
export function getMythCardSet(
  locale: string,
  setId: string
): MythCardSet | null {
  if (!SAFE_SEGMENT.test(setId)) return null;
  const safeLocale = isValidLocale(locale) ? locale : "en";

  const localized = readJsonFile<MythCardSet>(
    path.join(CONTENT_ROOT, safeLocale, "cards", `${setId}.json`)
  );
  if (localized && localized.cards?.length) return localized;

  if (safeLocale !== "en") {
    const fallback = readJsonFile<MythCardSet>(
      path.join(CONTENT_ROOT, "en", "cards", `${setId}.json`)
    );
    if (fallback && fallback.cards?.length) return fallback;
  }

  return null;
}
