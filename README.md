# MythFix

**Reliable health information in simple words, organised in clear categories, with every tip linked to a trusted source like WHO, NHS, or NIMH.**

Built for **Hack The Cure** — Track: **Health Education and Misinformation**  
Team: **Myth Busters**

---

## What is included

- **Home page** with instant search across topics, tips, and myths/facts, plus 7 category cards:
  1. Common Illnesses
  2. Nutrition
  3. Mental Health *(featuring **Eating and the Mind**, a kind, brain-based guide to binge eating disorder)*
  4. Mothers and Children
  5. Vaccines
  6. Symptoms of Disease
  7. Hygiene
- **Category pages** listing every topic in that category with reading time and source count.
- **Topic pages** displaying:
  - Simple explanation
  - Interactive 3-part brain visual (**Notice**, **Enjoy**, **Stop**) on *Eating and the Mind*
  - Key tips, each linked directly to its trusted public health source
  - Myths vs Facts
  - When to see a doctor
  - Full list of trusted source links
- **Multilingual support** via `next-intl` with a language switcher for:
  - English (`en`) — populated with 2 sample topics per category
  - Uzbek (`uz`) — English fallback marked `TODO`
  - Russian (`ru`) — English fallback marked `TODO`
  - Hausa (`ha`) — English fallback marked `TODO`
  - Yoruba (`yo`) — English fallback marked `TODO`
- **File-based JSON content** in `/content/<language>/<category>.json` — no database required, so new topics can be added without changing application code.

> **Scope note:** Rumour checker and offline mode are intentionally not included in this version and will be added in a future milestone.

---

## Tech Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS**
- **next-intl** for multilingual routing and UI copy
- **Lucide React** for clean, accessible icons

---

## How to Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in your browser:**
   Visit [http://localhost:3000](http://localhost:3000) (redirects automatically to `/en`, or pick another language from the switcher).

### Other Scripts

- `npm run build` — build the production bundle
- `npm run start` — run the production server after building
- `npm run lint` — run ESLint checks

---

## Adding or Translating Content (No Code Changes)

All health content lives in:

```
content/
  en/
    common-illnesses.json
    nutrition.json
    mental-health.json
    mothers-and-children.json
    vaccines.json
    symptoms-of-disease.json
    hygiene.json
  uz/   (TODO translations)
  ru/   (TODO translations)
  ha/   (TODO translations)
  yo/   (TODO translations)
```

To add a new topic, append an object to the `topics` array in the relevant category JSON file. It will automatically appear on the home page search, its category page, and at `/<locale>/category/<category>/<slug>`.

UI strings live in `messages/<locale>.json`.

---

## Team

**Myth Busters** — Hack The Cure (Health Education and Misinformation)

---

## Medical Disclaimer

MythFix provides educational health information only. It does not replace advice, diagnosis, or treatment from a qualified doctor, nurse, or health worker.
