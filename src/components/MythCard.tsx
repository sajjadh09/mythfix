import {
  CircleCheck,
  CircleX,
  ExternalLink,
  FileText,
  Languages,
  ListChecks,
  ShieldAlert,
} from "lucide-react";
import type { MythCard as MythCardData } from "@/lib/types";
import { ShareButton, type ShareButtonLabels } from "@/components/share/ShareButton";
import { ReadMore } from "@/components/ui/ReadMore";
import { splitFirstSentence } from "@/lib/text";

export interface MythCardLabels {
  myth: string;
  fact: string;
  harm: string;
  whatToDo: string;
  localNames: string;
  factSources: string;
  reportedIn: string;
  readMore: string;
  showLess: string;
  share: ShareButtonLabels;
}

export function MythCard({
  card,
  labels,
}: {
  card: MythCardData;
  labels: MythCardLabels;
}) {
  const headingId = `myth-card-${card.id}`;

  const { first: factFirst, rest: factRest } = splitFirstSentence(card.fact);
  const mainSource = card.factSources[0];
  const localNames = card.localNames ?? [];

  return (
    <article
      aria-labelledby={headingId}
      id={`card-${card.id}`}
      className="surface-card p-5 sm:p-6 flex flex-col gap-3.5 min-w-0"
    >
      <h3
        id={headingId}
        className="text-[21px] sm:text-[22px] font-semibold leading-snug text-[#152420]"
      >
        {card.topic}
      </h3>

      {/* Myth */}
      <div className="rounded-xl bg-[#fbece7] border border-[#f1d3c8] p-4">
        <p className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[#9c3e27] mb-1">
          <CircleX className="w-4 h-4 shrink-0" aria-hidden="true" />
          {labels.myth}
        </p>
        <p className="text-[16px] leading-relaxed text-[#3b2a24] break-words">
          {card.myth}
        </p>
      </div>

      {/* Fact: first sentence only while closed */}
      <div className="rounded-xl bg-[#e6f2ef] border border-[#c7e1dc] p-4">
        <p className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[#0e6359] mb-1">
          <CircleCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          {labels.fact}
        </p>
        <p className="text-[16px] leading-relaxed text-[#1d322d] break-words">
          {factFirst}
        </p>
      </div>

      {/* One source */}
      {mainSource && (
        <a
          href={mainSource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="source-pill self-start max-w-full"
        >
          <span className="break-words min-w-0">{mainSource.label}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      )}

      {/* Share as an image (WhatsApp etc.) */}
      <ShareButton
        fileName={`mythfix-${card.id}`}
        anchor={`card-${card.id}`}
        labels={labels.share}
        data={{
          verdict: card.verdict ?? "false",
          claim: card.myth,
          fact: card.fact,
          whatToDo: card.whatToDo,
          sourceNames: card.factSources.map((s) => s.label),
        }}
      />

      <ReadMore more={labels.readMore} less={labels.showLess} className="border-t border-[#f0ece3] pt-1">
        {factRest && (
          <p className="text-[16px] leading-relaxed text-[#1d322d] break-words">{factRest}</p>
        )}

        {/* Possible harm */}
        <div>
          <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#8f5810] mb-1">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            {labels.harm}
          </p>
          <p className="text-[15px] leading-relaxed text-[#4a5954] break-words">
            {card.harm}
          </p>
        </div>

        {/* What to do */}
        <div>
          <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#152420] mb-1.5">
            <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
            {labels.whatToDo}
          </p>
          <ul className="list-disc pl-5 space-y-1 text-[15px] leading-relaxed text-[#2f3f3a]">
            {card.whatToDo.map((step) => (
              <li key={step} className="break-words">
                {step}
              </li>
            ))}
          </ul>
        </div>

        {/* Local names: "Dogonyaro (neem)" */}
        {localNames.length > 0 && (
          <div>
            <p className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#152420] mb-1.5">
              <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
              {labels.localNames}
            </p>
            <ul className="flex flex-wrap gap-2">
              {localNames.map((ln) => (
                <li
                  key={`${ln.name}-${ln.language}`}
                  className="px-3 py-1 rounded-full bg-[#f4f0e7] text-[14px] text-[#3d4d48] break-words"
                >
                  <span className="font-semibold">{ln.name}</span>{" "}
                  <span className="text-[#667570]">({ln.refersTo || ln.language})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* All sources */}
        {card.factSources.length > 1 && (
          <div className="space-y-2">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-[#667570]">
              {labels.factSources}
            </p>
            <ul className="flex flex-wrap gap-2">
              {card.factSources.map((src) => (
                <li key={src.url} className="max-w-full">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-pill max-w-full"
                  >
                    <span className="break-words min-w-0">{src.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {card.reportedIn ? (
          <p className="text-[14px] leading-relaxed text-[#4a5954] break-words">
            <FileText
              className="inline w-4 h-4 mr-1 -mt-0.5 text-[#667570]"
              aria-hidden="true"
            />
            {labels.reportedIn}{" "}
            <a
              href={card.reportedIn.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0e6359] underline underline-offset-2 hover:text-[#0a4a42]"
            >
              {card.reportedIn.label}
            </a>
          </p>
        ) : card.mythOriginNote ? (
          <p className="text-[14px] leading-relaxed text-[#667570] break-words">
            {card.mythOriginNote}
          </p>
        ) : null}
      </ReadMore>
    </article>
  );
}
