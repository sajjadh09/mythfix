import type { ReactNode } from "react";
import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import type { GoDeeperSection as GoDeeperContent } from "@/lib/types";

interface GoDeeperSectionProps {
  section: GoDeeperContent;
  sourcePrefix: string;
  /** Extra content shown inside the section, e.g. the brain model. */
  children?: ReactNode;
}

/**
 * Research section that is closed by default. Uses native <details>/<summary>,
 * so it works with keyboards and screen readers without JavaScript.
 */
export function GoDeeperSection({
  section,
  sourcePrefix,
  children,
}: GoDeeperSectionProps) {
  return (
    <details className="group surface-card overflow-hidden">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-[56px] p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-[#f7f4ed] transition-colors">
        <span className="flex items-start gap-3 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-[#e6f2ef] text-[#0e6359] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[21px] sm:text-[24px] font-bold leading-snug text-[#152420]">
              {section.title}
            </span>
            {section.credit && (
              <span className="block text-[15px] font-medium text-[#4a5954] mt-0.5">
                {section.credit}
              </span>
            )}
          </span>
        </span>
        <ChevronDown
          className="w-6 h-6 text-[#0e6359] shrink-0 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="px-5 sm:px-6 pb-6 pt-1 space-y-6 border-t border-[#eee9de]">
        <p className="pt-4 text-[17px] text-[#35443f] leading-relaxed">
          {section.intro}
        </p>

        <ul className="space-y-4">
          {section.points.map((point, idx) => (
            <li
              key={idx}
              className="rounded-2xl bg-[#faf8f3] border border-[#ece6da] p-5 space-y-2.5"
            >
              <h3 className="text-[19px] font-semibold text-[#152420] leading-snug">
                {point.heading}
              </h3>
              <p className="text-[16px] sm:text-[17px] text-[#22322d] leading-relaxed">
                {point.text}
              </p>
              {point.sourceUrl && point.sourceLabel && (
                <a
                  href={point.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-pill"
                >
                  <span>
                    {sourcePrefix}: {point.sourceLabel}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>

        {children}

        {section.note && (
          <p className="text-[15px] text-[#4a5954] leading-relaxed">
            {section.note}
          </p>
        )}
      </div>
    </details>
  );
}
