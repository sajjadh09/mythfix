import { ExternalLink } from "lucide-react";

/** Small shared pieces for the plain text pages (/why, /about). */
export function SourceLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-start gap-1.5 text-[14px] font-semibold text-[#0e6359] hover:underline"
    >
      <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    </a>
  );
}

export function InfoSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="surface-card p-5 sm:p-7 space-y-3 min-w-0">
      <h2 id={id} className="text-[22px] sm:text-[25px] font-bold text-[#152420] leading-snug break-words">
        {title}
      </h2>
      {children}
    </section>
  );
}
