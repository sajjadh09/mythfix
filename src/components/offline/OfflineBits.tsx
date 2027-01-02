"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Download, Loader2, Trash2, WifiOff } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { isSaved, listSaved, offlineSupported, removePage, savePage, type SavedPage } from "@/lib/offline";

/** Registers public/sw.js (production builds only). */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // updateViaCache "none": the browser always re-fetches sw.js, so a new
    // version (new cache name) is found on the next visit and takes over.
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => {});
  }, []);
  return null;
}

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** True when the browser says it has no connection (false on the server). */
export function useOffline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => !navigator.onLine,
    () => false
  );
}

function subscribeSaved(cb: () => void) {
  window.addEventListener("mythfix-saved-change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("mythfix-saved-change", cb);
    window.removeEventListener("storage", cb);
  };
}

function useSavedList(): SavedPage[] {
  const raw = useSyncExternalStore(
    subscribeSaved,
    () => localStorage.getItem("mythfix-saved-pages") || "[]",
    () => "[]"
  );
  // listSaved() re-reads and validates; raw only triggers the update.
  return raw ? listSaved() : [];
}

type SaveState = "idle" | "saving" | "saved" | "failed" | "unsupported";

/** "Save for offline" button for a topic page. */
export function SaveOfflineButton({ path, title }: { path: string; title: string }) {
  const t = useTranslations("offline");
  const locale = useLocale();
  const list = useSavedList();
  const [state, setState] = useState<SaveState>("idle");
  const already = list.some((p) => p.url === path);
  const shown: SaveState = state === "idle" && already ? "saved" : state;

  async function onSave() {
    if (!offlineSupported()) {
      setState("unsupported");
      return;
    }
    setState("saving");
    try {
      await savePage({ url: path, title, locale });
      setState(isSaved(path) ? "saved" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={onSave}
        disabled={shown === "saving"}
        data-testid="save-offline"
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full border border-[#0e6359] text-[#0e6359] text-[16px] font-semibold hover:bg-[#e6f2ef] disabled:opacity-60 transition-colors"
      >
        {shown === "saving" ? (
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
        ) : shown === "saved" ? (
          <Check className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Download className="w-5 h-5" aria-hidden="true" />
        )}
        <span>{shown === "saving" ? t("saving") : shown === "saved" ? t("saved") : t("saveButton")}</span>
      </button>
      <p aria-live="polite" className="text-[14px] text-[#4a5954]">
        {shown === "saved" && (
          <Link href="/saved" className="font-semibold text-[#0e6359] hover:underline">
            {t("seeSaved")}
          </Link>
        )}
        {shown === "failed" && t("saveFailed")}
        {shown === "unsupported" && t("notSupported")}
      </p>
    </div>
  );
}

/** The list on /[locale]/saved. */
export function SavedPagesList() {
  const t = useTranslations("offline");
  const list = useSavedList();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) return null;
  if (!list.length) {
    return <p className="text-[17px] text-[#4a5954] leading-relaxed">{t("savedEmpty")}</p>;
  }
  return (
    <ul className="space-y-3" data-testid="saved-list">
      {list.map((p) => (
        <li key={p.url} className="surface-card p-4 flex flex-wrap items-center justify-between gap-3 min-w-0">
          <span className="min-w-0 flex-1">
            <a href={p.url} className="block text-[18px] font-semibold text-[#0e6359] hover:underline break-words">
              {p.title}
            </a>
            <span className="block text-[14px] text-[#4a5954]">
              {t("savedOn", { date: p.savedAt.slice(0, 10) })}
            </span>
          </span>
          <button
            type="button"
            onClick={() => removePage(p.url)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-[#d9d2c4] text-[15px] font-semibold text-[#7a2410] hover:bg-[#fbe4dc] transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{t("remove")}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Box shown on the checker page when there is no internet. */
export function CheckerOfflineNotice() {
  const t = useTranslations("offline");
  return (
    <p
      data-testid="checker-offline"
      className="rounded-2xl bg-[#fbf0dd] border border-[#ecd9b4] p-4 text-[16px] font-semibold text-[#5c3a0a] flex gap-2"
    >
      <WifiOff className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <span className="min-w-0">
        {t("checkerOffline")}{" "}
        <Link href="/saved" className="underline">
          {t("footerLink")}
        </Link>
      </span>
    </p>
  );
}
