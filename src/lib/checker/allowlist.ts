/**
 * Trusted WHO / NHS pages the Rumour Checker may show as sources.
 * Every URL here was opened and checked by hand (page loads, title matches)
 * on 2027-01-01. The AI can only pick from these by id; it can never add a URL.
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
];

/** Always shown with the "go to a clinic now" box. */
export const EMERGENCY_SOURCE_IDS = ["nhs-999", "nhs-ae", "nhs-chest-pain", "nhs-fainting"];
export const SELF_HARM_SOURCE_IDS = ["nhs-suicidal-thoughts", "who-suicide"];
