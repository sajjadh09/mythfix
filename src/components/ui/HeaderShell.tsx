"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Sticky header that slides away when scrolling down and comes back when
 * scrolling up (phones and small tablets only; from 768px it always shows).
 * No sliding animation when the user asks for reduced motion.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const dy = y - lastY.current;
        if (window.innerWidth >= 768 || y < 80) setHidden(false);
        else if (dy > 6) setHidden(true);
        else if (dy < -6) setHidden(false);
        if (Math.abs(dy) > 6) lastY.current = y;
      });
    }
    // A focused element inside the header (keyboard users) keeps it visible.
    function onFocus(e: FocusEvent) {
      if ((e.target as HTMLElement)?.closest?.("[data-site-header]")) setHidden(false);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <header
      data-site-header
      data-hidden={hidden ? "true" : "false"}
      className={`sticky top-0 z-40 bg-[#faf8f3]/95 backdrop-blur-md border-b border-[#e6e0d5] motion-safe:transition-transform motion-safe:duration-200 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      {children}
    </header>
  );
}
