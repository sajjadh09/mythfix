import { forwardRef } from "react";
import { Check, CircleHelp, TriangleAlert, X, type LucideIcon } from "lucide-react";

export type ShareVerdict = "false" | "misleading" | "true" | "unverified";

export interface ShareCardData {
  verdict: ShareVerdict;
  claim: string;
  fact: string;
  whatToDo: string[];
  sourceNames: string[];
}

export interface ShareCardLabels {
  /** Big localized verdict words, e.g. FALSE, MISLEADING, TRUE, NOT VERIFIED. */
  verdict: Record<ShareVerdict, string>;
  claim: string;
  fact: string;
  whatToDo: string;
  source: string;
  notMedicalAdvice: string;
  /** Shown under a "true" verdict: a claim can be partly right and still mislead. */
  trueCaveat?: string;
}

/**
 * Colours and an icon for each verdict, so the label is obvious even without
 * reading. Icons are SVG (not text symbols) so they never depend on a font.
 */
const VERDICT_LOOK: Record<ShareVerdict, { bg: string; Icon: LucideIcon }> = {
  false: { bg: "#b3261e", Icon: X },
  misleading: { bg: "#a05a00", Icon: TriangleAlert },
  true: { bg: "#17703f", Icon: Check },
  unverified: { bg: "#4a5561", Icon: CircleHelp },
};

export const SHARE_SITE = "mythfix.vercel.app";

export function shortenText(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("। "));
  if (lastStop > max * 0.3) return cut.slice(0, lastStop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max).trim()}…`;
}

/**
 * The picture that is shared (1080 px wide at pixelRatio 2). Inline styles
 * only, so the copy html-to-image makes looks exactly the same.
 */
export const ShareCardImage = forwardRef<HTMLDivElement, { data: ShareCardData; labels: ShareCardLabels }>(
  function ShareCardImage({ data, labels }, ref) {
    const look = VERDICT_LOOK[data.verdict];
    const word = labels.verdict[data.verdict];
    const wordSize = word.length > 14 ? 21 : word.length > 9 ? 25 : 31;
    const steps = data.whatToDo.filter(Boolean).slice(0, 2).map((s) => shortenText(s, 110));
    const sources = data.sourceNames.filter(Boolean).slice(0, 2);

    return (
      <div
        ref={ref}
        style={{
          width: 540,
          boxSizing: "border-box",
          padding: 24,
          background: "#fffdf8",
          fontFamily: "var(--font-inter), 'Noto Sans', Arial, sans-serif",
          color: "#152420",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Verdict right beside the claim */}
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            borderRadius: 18,
            overflow: "hidden",
            border: `3px solid ${look.bg}`,
          }}
        >
          <div
            style={{
              width: 168,
              flexShrink: 0,
              background: look.bg,
              color: "#ffffff",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "14px 10px",
              textAlign: "center",
              gap: 4,
            }}
          >
            <look.Icon size={48} strokeWidth={3.2} color="#ffffff" aria-hidden="true" />
            <span
              style={{
                fontSize: wordSize,
                lineHeight: 1.1,
                fontWeight: 800,
                letterSpacing: 0.3,
                overflowWrap: "anywhere",
              }}
            >
              {word}
            </span>
          </div>
          <div style={{ padding: "14px 16px", background: "#ffffff", flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", color: look.bg, letterSpacing: 0.5 }}>
              {labels.claim}
            </div>
            <div style={{ fontSize: 20, lineHeight: 1.3, fontWeight: 600, marginTop: 4, overflowWrap: "anywhere" }}>
              “{shortenText(data.claim, 190)}”
            </div>
          </div>
        </div>

        {data.verdict === "true" && labels.trueCaveat && (
          <div style={{ fontSize: 15, lineHeight: 1.35, fontWeight: 700, color: "#5c3a0a", background: "#fbf0dd", border: "1px solid #ecd9b4", borderRadius: 12, padding: "8px 12px", overflowWrap: "anywhere" }}>
            {labels.trueCaveat}
          </div>
        )}

        {data.fact && (
          <div style={{ background: "#e6f2ef", border: "1px solid #c7e1dc", borderRadius: 14, padding: "12px 14px" }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", color: "#0e6359", letterSpacing: 0.5 }}>
              {labels.fact}
            </div>
            <div style={{ fontSize: 17, lineHeight: 1.4, marginTop: 4, overflowWrap: "anywhere" }}>
              {shortenText(data.fact, 240)}
            </div>
          </div>
        )}

        {steps.length > 0 && (
          <div style={{ padding: "0 4px" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#152420" }}>{labels.whatToDo}</div>
            <ul style={{ margin: "6px 0 0", paddingLeft: 22, listStyleType: "disc", fontSize: 16, lineHeight: 1.4 }}>
              {steps.map((s, i) => (
                <li key={i} style={{ marginTop: i ? 4 : 0, overflowWrap: "anywhere" }}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {sources.length > 0 && (
          <div style={{ fontSize: 13, lineHeight: 1.4, color: "#4a5954", padding: "0 4px", overflowWrap: "anywhere" }}>
            <strong>{labels.source}:</strong> {sources.join(" · ")}
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            borderTop: "1px solid #e6e0d5",
            paddingTop: 12,
          }}
        >
          <span style={{ fontSize: 17, fontWeight: 800, color: "#0e6359" }}>{SHARE_SITE}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#7a2410", textAlign: "right" }}>
            {labels.notMedicalAdvice}
          </span>
        </div>
      </div>
    );
  }
);
