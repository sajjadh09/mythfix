"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Shows the first `initial` children and a "Show more" button for the rest.
 * Opens by itself when the page is opened at the id of a hidden child
 * (e.g. a checker result linking to /en#card-...).
 */
export function ShowMore({
  initial,
  label,
  className,
  children,
}: {
  initial: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function check() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (el && el.closest("[data-showmore-rest]")) {
        setOpen(true);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      }
    }
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  const rest = items.slice(initial);
  return (
    <>
      <div className={className} data-open={open ? "true" : "false"}>
        {items.slice(0, initial)}
        {rest.length > 0 &&
          (open ? rest : (
            <div data-showmore-rest hidden>
              {rest}
            </div>
          ))}
      </div>
      {rest.length > 0 && !open && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full border border-[#c7e1dc] bg-white text-[16px] font-semibold text-[#0e6359] hover:bg-[#e6f2ef] transition-colors"
          >
            <span>{label}</span>
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
