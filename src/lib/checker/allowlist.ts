/**
 * Trusted WHO / NHS pages the Rumour Checker may show as sources.
 * Every URL here was opened and checked by hand (page loads, title matches)
 * on 2027-01-01 (first 15) or 2027-01-02 (the rest, opened with curl: HTTP 200
 * and the page title matches the label). The AI can only pick from these by id;
 * it can never add a URL.
 * Myth card sources (content/<locale>/cards/*.json) are added at runtime.
 */
export interface TrustedSource {
  id: string;
  label: string;
  organization: string;
  url: string;
}

export const TRUSTED_SOURCES: TrustedSource[] = [
  { id: "who-malaria", label: "WHO: Malaria fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" },
  { id: "who-diarrhoea", label: "WHO: Diarrhoeal disease fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease" },
  { id: "who-cholera", label: "WHO: Cholera fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/cholera" },
  { id: "who-drinking-water", label: "WHO: Drinking-water fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/drinking-water" },
  { id: "who-typhoid", label: "WHO: Typhoid fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/typhoid" },
  { id: "who-hypertension", label: "WHO: Hypertension fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/hypertension" },
  { id: "who-hiv", label: "WHO: HIV and AIDS fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids" },
  { id: "who-measles", label: "WHO: Measles fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/measles" },
  { id: "who-tuberculosis", label: "WHO: Tuberculosis fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" },
  { id: "who-suicide", label: "WHO: Suicide fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/suicide" },
  { id: "nhs-999", label: "NHS: When to call 999", organization: "NHS", url: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-call-999/" },
  { id: "nhs-ae", label: "NHS: When to go to A&E", organization: "NHS", url: "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/when-to-go-to-ae/" },
  { id: "nhs-fainting", label: "NHS: Fainting", organization: "NHS", url: "https://www.nhs.uk/conditions/fainting/" },
  { id: "nhs-chest-pain", label: "NHS: Chest pain", organization: "NHS", url: "https://www.nhs.uk/conditions/chest-pain/" },
  { id: "nhs-suicidal-thoughts", label: "NHS: Help for suicidal thoughts", organization: "NHS", url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/" },
  { id: "who-healthy-diet", label: "WHO: Healthy diet fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  { id: "who-obesity", label: "WHO: Obesity and overweight fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight" },
  { id: "who-diabetes", label: "WHO: Diabetes fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/diabetes" },
  { id: "who-cancer", label: "WHO: Cancer fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/cancer" },
  { id: "who-physical-activity", label: "WHO: Physical activity fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
  { id: "who-tobacco", label: "WHO: Tobacco and nicotine fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/tobacco" },
  { id: "who-alcohol", label: "WHO: Alcohol fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/alcohol" },
  { id: "who-amr", label: "WHO: Antimicrobial resistance fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance" },
  { id: "who-depression", label: "WHO: Depressive disorder (depression) fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/depression" },
  { id: "who-cvd", label: "WHO: Cardiovascular diseases (CVDs) fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)" },
  { id: "who-hepatitis-b", label: "WHO: Hepatitis B fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-b" },
  { id: "who-infant-feeding", label: "WHO: Infant and young child feeding fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding" },
  { id: "who-covid", label: "WHO: Coronavirus disease (COVID-19) fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-(covid-19)" },
  { id: "who-oral-health", label: "WHO: Oral health fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/oral-health" },
  { id: "who-sickle-cell", label: "WHO: Sickle-cell disease fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/sickle-cell-disease" },
  { id: "who-dementia", label: "WHO: Dementia fact sheet", organization: "World Health Organization", url: "https://www.who.int/news-room/fact-sheets/detail/dementia" },
  { id: "who-vaccination", label: "WHO: Vaccines and immunization: What is vaccination?", organization: "World Health Organization", url: "https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-what-is-vaccination" },
  { id: "nhs-vaccination-safe", label: "NHS: Why vaccination is important and the safest way to protect yourself", organization: "NHS", url: "https://www.nhs.uk/vaccinations/why-vaccination-is-important-and-the-safest-way-to-protect-yourself/" },
  { id: "nhs-antibiotics", label: "NHS: Antibiotics", organization: "NHS", url: "https://www.nhs.uk/medicines/antibiotics/" },
  { id: "nhs-type-2-diabetes", label: "NHS: Type 2 diabetes", organization: "NHS", url: "https://www.nhs.uk/conditions/type-2-diabetes/" },
  { id: "nhs-exercise", label: "NHS: Exercise", organization: "NHS", url: "https://www.nhs.uk/live-well/exercise/" },
  { id: "nhs-sleep", label: "NHS: Sleep and tiredness", organization: "NHS", url: "https://www.nhs.uk/live-well/sleep-and-tiredness/" },
  { id: "nhs-cancer", label: "NHS: Cancer", organization: "NHS", url: "https://www.nhs.uk/conditions/cancer/" },
  { id: "nhs-vitamins", label: "NHS: Vitamins and minerals", organization: "NHS", url: "https://www.nhs.uk/conditions/vitamins-and-minerals/" },
  { id: "nhs-vitamin-d", label: "NHS: Vitamin D", organization: "NHS", url: "https://www.nhs.uk/conditions/vitamins-and-minerals/vitamin-d/" },
  { id: "nhs-eat-well", label: "NHS: Eat well", organization: "NHS", url: "https://www.nhs.uk/live-well/eat-well/" },
  { id: "nhs-high-blood-pressure", label: "NHS: High blood pressure", organization: "NHS", url: "https://www.nhs.uk/conditions/high-blood-pressure/" },
  { id: "nhs-obesity", label: "NHS: Overweight and obesity in adults", organization: "NHS", url: "https://www.nhs.uk/conditions/overweight-and-obesity/" },
  { id: "nhs-quit-smoking", label: "NHS: Quit smoking", organization: "NHS", url: "https://www.nhs.uk/live-well/quit-smoking/" },
  { id: "nhs-alcohol", label: "NHS: Alcohol advice", organization: "NHS", url: "https://www.nhs.uk/live-well/alcohol-advice/" },
  { id: "nhs-depression", label: "NHS: Depression in adults", organization: "NHS", url: "https://www.nhs.uk/mental-health/conditions/depression-in-adults/" },
  { id: "nhs-malaria", label: "NHS: Malaria", organization: "NHS", url: "https://www.nhs.uk/conditions/malaria/" },
];

/** Always shown with the "go to a clinic now" box. */
export const EMERGENCY_SOURCE_IDS = ["nhs-999", "nhs-ae", "nhs-chest-pain", "nhs-fainting"];
export const SELF_HARM_SOURCE_IDS = ["nhs-suicidal-thoughts", "who-suicide"];
