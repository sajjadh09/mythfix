import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InfoSection, SourceLink } from "@/components/InfoBits";

// Order and roles as the team chose them; role labels live in messages (about.*).
const TEAM: { name: string; role: "leadDeveloper" | "productDesignLead" | "researchLead" | "outreachTestingLead" }[] = [
  { name: "Sajjad Hassan", role: "leadDeveloper" },
  { name: "Habiba Abdurashidova", role: "productDesignLead" },
  { name: "Jenna Boshra", role: "researchLead" },
  { name: "Zoya Hoorain", role: "outreachTestingLead" },
];

// Model names as set in src/lib/checker/gemini.ts.
const GEMINI_MAIN = "gemini-3.5-flash-lite";
const GEMINI_FALLBACK = "gemini-3.8-flash";

const LINKS = {
  africaCheck: "https://africacheck.org/what-we-do/fact-checking-research",
  ccBySa: "https://creativecommons.org/licenses/by-sa/4.0/",
  trueSeeker: "https://www.trueseeker.com",
  ccBy: "https://creativecommons.org/licenses/by/4.0/",
  factCheck: "https://developers.google.com/fact-check/tools/api",
  gemini: "https://ai.google.dev/gemini-api/docs/models",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("metaTitle"), description: t("intro") };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const footer = await getTranslations("footer");
  const p = "text-[17px] text-[#33423d] leading-relaxed";
  const h3 = "text-[18px] font-bold text-[#152420]";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 space-y-6">
      <header className="space-y-3">
        <h1 className="text-[32px] sm:text-[40px] font-bold text-[#152420] leading-tight break-words">
          {t("title")}
        </h1>
        <p className="text-[18px] text-[#4a5954] leading-relaxed">{t("intro")}</p>
      </header>

      <InfoSection id="about-team" title={t("teamTitle", { team: footer("teamName") })}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {TEAM.map((m) => (
            <li key={m.name} className="rounded-2xl bg-[#f4f0e7] px-4 py-3 min-w-0">
              <span className="block text-[17px] font-bold text-[#152420] break-words">{m.name}</span>
              <span className="block text-[15px] text-[#4a5954] break-words">{t(m.role)}</span>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection id="about-data" title={t("dataTitle")}>
        <div className="space-y-2">
          <h3 className={h3}>Africa Check</h3>
          <p className={p}>{t("africaCheckText")}</p>
          <p className={p}>{t("licence", { licence: "CC BY-SA 4.0" })}</p>
          <div className="flex flex-col gap-1.5">
            <SourceLink href={LINKS.africaCheck} label={t("africaCheckLink")} />
            <SourceLink href={LINKS.ccBySa} label="CC BY-SA 4.0" />
          </div>
        </div>
        <div className="space-y-2 pt-3">
          <h3 className={h3}>TrueSeeker</h3>
          <p className={p}>{t("trueSeekerText")}</p>
          <p className={p}>{t("licence", { licence: "CC BY 4.0" })}</p>
          <div className="flex flex-col gap-1.5">
            <SourceLink href={LINKS.trueSeeker} label="trueseeker.com" />
            <SourceLink href={LINKS.ccBy} label="CC BY 4.0" />
          </div>
        </div>
      </InfoSection>

      <InfoSection id="about-tools" title={t("toolsTitle")}>
        <div className="space-y-2">
          <h3 className={h3}>Google Fact Check Tools API</h3>
          <p className={p}>{t("factCheckText")}</p>
          <SourceLink href={LINKS.factCheck} label="developers.google.com/fact-check" />
        </div>
        <div className="space-y-2 pt-3">
          <h3 className={h3}>Google Gemini</h3>
          <p className={p}>
            {t("geminiText", { main: GEMINI_MAIN, fallback: GEMINI_FALLBACK })}
          </p>
          <SourceLink href={LINKS.gemini} label="ai.google.dev/gemini-api" />
        </div>
      </InfoSection>

      <InfoSection id="about-disclaimer" title={t("disclaimerTitle")}>
        <p className={p}>{footer("disclaimer")}</p>
        <p className={p}>{t("seeHealthWorker")}</p>
      </InfoSection>
    </div>
  );
}
