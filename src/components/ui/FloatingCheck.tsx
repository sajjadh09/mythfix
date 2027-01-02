"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SearchCheck } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";

/**
 * Floating "Check a rumour" button on every page except the checker.
 * Hidden while the footer (or the home page's own Check button) is on
 * screen, so it never sits over the footer links or doubles the hero button.
 * <main> has extra bottom padding on phones so it never covers the last text.
 */
export function FloatingCheck() {
  const t = useTranslations("checker");
  const pathname = usePathname();
  const onChecker = pathname === "/check" || pathname.startsWith("/check/");
  const [blocked, setBlocked] = useState(true);
  // Reading (scrolling down) hides it so it does not sit over the text;
  // scrolling up or stopping near the top brings it back.
  const [reading, setReading] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        if (y - last > 8) setReading(true);
        else if (last - y > 8) setReading(false);
        if (Math.abs(y - last) > 8) last = y;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (onChecker) return;
    const targets = [
      document.querySelector("footer"),
      document.getElementById("rumour-checker-cta"),
    ].filter(Boolean) as Element[];
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setBlocked(visible.size > 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onChecker, pathname]);

  if (onChecker) return null;
  const hide = blocked || reading;

  return (
    <div
      className={`fixed z-30 right-4 bottom-4 sm:right-6 sm:bottom-6 max-w-[calc(100vw-2rem)] motion-safe:transition-[opacity,transform] motion-safe:duration-200 ${
        hide ? "opacity-0 translate-y-3 pointer-events-none" : "opacity-100 translate-y-0"
      }`}
      aria-hidden={hide ? "true" : undefined}
    >
      <Link
        href="/check"
        id="floating-check"
        tabIndex={hide ? -1 : undefined}
        className="btn-action min-h-[52px] px-5 text-[16px] leading-tight"
      >
        <SearchCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0">{t("homeCta")}</span>
      </Link>
    </div>
  );
}
