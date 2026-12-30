export const LOCALES = ["en", "uz", "ru", "ha", "yo"] as const;
export type Locale = (typeof LOCALES)[number];

export interface LocaleInfo {
  code: Locale;
  name: string;
  nativeName: string;
  shortLabel: string;
}

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { code: "en", name: "English", nativeName: "English", shortLabel: "EN" },
  uz: { code: "uz", name: "Uzbek", nativeName: "Oʻzbekcha", shortLabel: "UZ" },
  ru: { code: "ru", name: "Russian", nativeName: "Русский", shortLabel: "RU" },
  ha: { code: "ha", name: "Hausa", nativeName: "Hausa", shortLabel: "HA" },
  yo: { code: "yo", name: "Yoruba", nativeName: "Yorùbá", shortLabel: "YO" },
};

export interface SourceLink {
  id: string;
  label: string;
  organization: string;
  url: string;
}

export interface HealthTip {
  text: string;
  sourceId: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface MythFact {
  myth: string;
  fact: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export interface BrainPart {
  id: "notice" | "enjoy" | "stop";
  title: string;
  subtitle: string;
  everydayRole: string;
  inBingeEating: string;
  levelLabel: string;
}

export interface BrainModelSection {
  title: string;
  intro: string;
  takeaway: string;
  parts: BrainPart[];
}

export interface Topic {
  slug: string;
  title: string;
  summary: string;
  readingTimeMinutes: number;
  featured?: boolean;
  lastReviewed: string;
  simpleExplanation: string[];
  brainModel?: BrainModelSection;
  keyTips: HealthTip[];
  mythsVsFacts: MythFact[];
  whenToSeeDoctor: {
    intro: string;
    signs: string[];
    urgentNote?: string;
  };
  sources: SourceLink[];
}

export interface CategoryContent {
  slug: string;
  title: string;
  description: string;
  icon:
    | "thermometer"
    | "apple"
    | "brain"
    | "baby"
    | "shield"
    | "activity"
    | "droplets";
  colorTheme:
    | "teal"
    | "sage"
    | "amber"
    | "rose"
    | "sky"
    | "coral"
    | "mint";
  order: number;
  todo?: string;
  topics: Topic[];
}

export interface SearchableTopic {
  categorySlug: string;
  categoryTitle: string;
  slug: string;
  title: string;
  summary: string;
  searchText: string;
  readingTimeMinutes: number;
  icon: CategoryContent["icon"];
  colorTheme: CategoryContent["colorTheme"];
}
