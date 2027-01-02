#!/usr/bin/env node
/**
 * Flags strings in messages/<locale>.json and content/<locale>/**.json that are
 * still identical to English. Usage:
 *   node scripts/check-translations.mjs            # summary for all locales
 *   node scripts/check-translations.mjs uz --list  # list every untranslated string
 *   node scripts/check-translations.mjs --json out.json
 * Exit code 1 when any locale has untranslated strings.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const LOCALES = ["uz", "ru", "ha", "yo"];

// Keys whose values are not user-facing text (ids, urls, enums, dates, numbers).
const SKIP_KEYS = new Set([
  "slug", "icon", "colorTheme", "order", "sourceId", "sourceUrl", "url", "id",
  "lastReviewed", "readingTimeMinutes", "featured", "claimId", "verdict", "todo",
  "show", "date", "checkedAt", "savedAt", "claimReviewUrl",
]);

// Strings that are legitimately the same in every language.
const ALLOWED = new Set([
  "MythFix", "WHO", "NHS", "NIMH", "CDC", "UNICEF", "NCDC", "Africa Check",
  "Myth Busters", "{count}/{max}", "Dogonyaro", "OK", "EN", "UZ", "RU", "HA", "YO",
  "Hausa", "Yoruba", "Igbo", "English", "Google", "Gemini", "WhatsApp",
  // Local plant names from the Africa Check reports and a scientific name
  "Onugbu", "Ewuro", "Utazi", "Arokeke", "Efinrin", "Nchanwu", "Daidoya",
  "Gongronema latifolium", "neem",
  // Research paper citations stay in their original language
  "Frank GKW et al. Association of Brain Reward Learning Response With Harm Avoidance, Weight Gain, and Hypothalamic Effective Connectivity in Adolescent Anorexia Nervosa. JAMA Psychiatry, 2018",
  "Pasquale EK, Boyar AM, Boutelle KN. Reward and Inhibitory Control as Mechanisms and Treatment Targets for Binge Eating Disorder. Current Psychiatry Reports, 2024",
]);

// Saved live answers from the Rumour Checker are kept exactly as the AI returned them.
const EXCLUDED_FILES = new Set(["content/{L}/checker/examples.json"]);

function isIgnorable(s) {
  const t = s.trim();
  if (!t) return true;
  if (ALLOWED.has(t)) return true;
  if (/^https?:\/\//.test(t)) return true;
  if (/^[A-Z]{2,}-[A-Z0-9-]+$/.test(t)) return true; // claim ids
  if (/^[\d\s.,:/%+-]+$/.test(t)) return true;
  // No latin letters worth translating (e.g. only placeholders/punctuation)
  const letters = t.replace(/\{[^}]*\}/g, "").replace(/[^A-Za-z]/g, "");
  if (letters.length < 2) return true;
  return false;
}

// UI message keys can share names with content keys (e.g. topic.lastReviewed), so
// messages files only skip the on/off switch.
let skipKeys = SKIP_KEYS;
const MESSAGE_SKIP_KEYS = new Set(["show"]);

function walk(enNode, locNode, p, out) {
  if (typeof enNode === "string") {
    const key = p[p.length - 1];
    if (skipKeys.has(String(key))) return;
    if (typeof locNode === "string" && locNode === enNode && !isIgnorable(enNode)) {
      out.push({ path: p.join("."), text: enNode });
    }
    if (locNode === undefined) out.push({ path: p.join("."), text: enNode, missing: true });
    return;
  }
  if (Array.isArray(enNode)) {
    enNode.forEach((v, i) => walk(v, Array.isArray(locNode) ? locNode[i] : undefined, [...p, i], out));
    return;
  }
  if (enNode && typeof enNode === "object") {
    for (const k of Object.keys(enNode)) {
      if (skipKeys.has(k)) continue;
      walk(enNode[k], locNode ? locNode[k] : undefined, [...p, k], out);
    }
  }
}

function files() {
  const list = ["messages/{L}.json"];
  const enDir = path.join(ROOT, "content/en");
  const rec = (dir, rel) => {
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      if (fs.statSync(full).isDirectory()) rec(full, `${rel}/${f}`);
      else if (f.endsWith(".json")) list.push(`content/{L}${rel}/${f}`);
    }
  };
  rec(enDir, "");
  return list.filter((f) => !EXCLUDED_FILES.has(f));
}

const args = process.argv.slice(2);
const only = args.find((a) => LOCALES.includes(a));
const listMode = args.includes("--list");
const jsonIdx = args.indexOf("--json");
const report = {};
let total = 0;
for (const L of only ? [only] : LOCALES) {
  report[L] = {};
  for (const tpl of files()) {
    const en = JSON.parse(fs.readFileSync(path.join(ROOT, tpl.replace("{L}", "en")), "utf8"));
    const locPath = path.join(ROOT, tpl.replace("{L}", L));
    const loc = fs.existsSync(locPath) ? JSON.parse(fs.readFileSync(locPath, "utf8")) : undefined;
    const out = [];
    skipKeys = tpl.startsWith("messages/") ? MESSAGE_SKIP_KEYS : SKIP_KEYS;
    walk(en, loc, [], out);
    if (out.length) report[L][tpl.replace("{L}", L)] = out;
  }
  const n = Object.values(report[L]).reduce((a, b) => a + b.length, 0);
  total += n;
  console.log(`${L}: ${n} untranslated`);
  if (listMode) for (const [f, items] of Object.entries(report[L])) {
    console.log(`  ${f}`);
    for (const it of items) console.log(`    ${it.path}${it.missing ? " (MISSING)" : ""}: ${it.text.slice(0, 100)}`);
  }
}
if (jsonIdx >= 0) fs.writeFileSync(args[jsonIdx + 1], JSON.stringify(report, null, 2));
process.exit(total ? 1 : 0);
