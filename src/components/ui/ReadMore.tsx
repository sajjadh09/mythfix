import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * "Read more" built on native <details>/<summary>: works without JavaScript,
 * with keyboards and screen readers. The label swaps to "Show less" when open.
 */
export function ReadMore({
  more,
  less,
  children,
  className = "",
  id,
  title,
}: {
  /** Optional line that says what is inside, shown above the label. */
  title?: string;
  more: string;
  less: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <details id={id} className={`readmore group ${className}`}>
      <summary className="cursor-pointer min-h-[44px] flex flex-col justify-center py-1 text-[#0e6359] hover:text-[#0a4a42]">
        {title && (
          <span className="block font-serif text-[19px] sm:text-[21px] font-semibold leading-snug text-[#152420]">{title}</span>
        )}
        <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold hover:underline underline-offset-2">
          <span className="rm-more">{more}</span>
          <span className="rm-less">{less}</span>
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </summary>
      <div className="pt-2 space-y-4">{children}</div>
    </details>
  );
}
