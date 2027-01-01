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

export interface HelpLink {
  label: string;
  url: string;
}

export interface GoDeeperPoint {
  heading: string;
  text: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

/** Optional research section, shown closed by default. */
export interface GoDeeperSection {
  title: string;
  /** Credit line shown on the closed toggle, e.g. "Research lead: Jenna Boshra". */
  credit?: string;
  intro: string;
  points: GoDeeperPoint[];
  /** Short note shown under the research points. */
  note?: string;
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
  /** When present, the brain model is shown inside this closed-by-default section. */
  goDeeper?: GoDeeperSection;
  keyTips: HealthTip[];
  mythsVsFacts: MythFact[];
  whenToSeeDoctor: {
    /** Overrides the default "When to see a doctor" heading. */
    heading?: string;
    intro: string;
    signs: string[];
    /** Signs that need a clinic straight away, shown in their own box. */
    urgentHeading?: string;
    urgentSigns?: string[];
    /** Trusted pages (e.g. NHS "call 999" sections) backing the urgent signs, shown inside the urgent box. */
    urgentSources?: HelpLink[];
    urgentNote?: string;
    helpLinks?: HelpLink[];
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

/* ---------- Myth cards ---------- */

export interface MythCardSource {
  label: string;
  organization: string;
  url: string;
}

export interface MythCardLocalName {
  name: string;
  /** Language label from the original report, with spelling standardised (e.g. "Igbo", not "Ibo"). */
  language: string;
  refersTo?: string;
}

/** Where a rumour was reported (e.g. an Africa Check quarterly report PDF). */
export interface MythCardReport {
  label: string;
  url: string;
  /** Row id in /data/africa_check_nigeria_health_myths.json, e.g. AC-NG-R1-005. */
  claimId: string;
}

export interface MythCard {
  id: string;
  /** Verdict shown on the share image. Myth cards are FALSE unless a card says otherwise. */
  verdict?: "false" | "misleading" | "true" | "unverified";
  topic: string;
  myth: string;
  fact: string;
  harm: string;
  whatToDo: string[];
  localNames?: MythCardLocalName[];
  /** Trusted pages (WHO, NHS…) that support the fact. At least one is required. */
  factSources: MythCardSource[];
  /** Where the myth was reported. Omitted for common beliefs not taken from a report. */
  reportedIn?: MythCardReport;
  /** Shown instead of reportedIn when the myth is a common belief not taken from a report. */
  mythOriginNote?: string;
}

export interface MythCardSet {
  id: string;
  title: string;
  intro: string;
  cards: MythCard[];
}
