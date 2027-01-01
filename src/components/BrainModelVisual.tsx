"use client";

import { useState } from "react";
import { Eye, Hand, Sparkles } from "lucide-react";
import type { BrainModelSection } from "@/lib/types";

interface BrainModelVisualProps {
  model: BrainModelSection;
  everydayLabel: string;
  bingeLabel: string;
}

const PART_STYLES = {
  notice: {
    bg: "#fbf0dd",
    ink: "#8f5810",
    bar: "#d18b27",
    everydayWidth: "52%",
    bingeWidth: "82%",
    Icon: Eye,
  },
  enjoy: {
    bg: "#f9eaee",
    ink: "#963b52",
    bar: "#c4516e",
    everydayWidth: "54%",
    bingeWidth: "90%",
    Icon: Sparkles,
  },
  stop: {
    bg: "#e4f2ef",
    ink: "#0e6359",
    bar: "#0e6359",
    everydayWidth: "74%",
    bingeWidth: "28%",
    Icon: Hand,
  },
} as const;

export function BrainModelVisual({
  model,
  everydayLabel,
  bingeLabel,
}: BrainModelVisualProps) {
  const [mode, setMode] = useState<"binge" | "everyday">("binge");

  return (
    <section
      aria-labelledby="brain-model-heading"
      className="surface-card p-4 sm:p-8 space-y-6"
    >
      <div className="space-y-2.5">
        <h2
          id="brain-model-heading"
          className="text-[26px] sm:text-[30px] font-semibold leading-tight text-[#152420]"
        >
          {model.title}
        </h2>
        <p className="text-[17px] text-[#4a5954] leading-relaxed max-w-2xl">
          {model.intro}
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label={model.title}
        className="flex flex-wrap w-fit max-w-full gap-1 p-1.5 rounded-3xl bg-[#f2efe7] border border-[#e6e0d5]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "everyday"}
          onClick={() => setMode("everyday")}
          className={`min-h-[42px] px-4 sm:px-5 rounded-full text-[15px] font-semibold transition-all cursor-pointer ${
            mode === "everyday"
              ? "bg-white text-[#152420] shadow-sm"
              : "text-[#4a5954] hover:text-[#152420]"
          }`}
        >
          {everydayLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "binge"}
          onClick={() => setMode("binge")}
          className={`min-h-[42px] px-4 sm:px-5 rounded-full text-[15px] font-semibold transition-all cursor-pointer ${
            mode === "binge"
              ? "bg-[#0e6359] text-white shadow-sm"
              : "text-[#4a5954] hover:text-[#152420]"
          }`}
        >
          {bingeLabel}
        </button>
      </div>

      {/* Signal Balance SVG Meter */}
      <div className="rounded-2xl bg-[#faf8f3] border border-[#ece6da] p-4 sm:p-6">
        <div className="grid gap-6 md:grid-cols-3">
          {model.parts.map((part) => {
            const style = PART_STYLES[part.id];
            const Icon = style.Icon;
            const width =
              mode === "binge" ? style.bingeWidth : style.everydayWidth;

            return (
              <div
                key={part.id}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: style.bg, color: style.ink }}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="leading-tight">
                    <h3 className="font-serif text-[22px] font-semibold text-[#152420]">
                      {part.title}
                    </h3>
                    <p className="text-[14px] font-medium text-[#667570]">
                      {part.subtitle}
                    </p>
                  </div>
                </div>

                {/* Signal Strength Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px] font-semibold">
                    <span style={{ color: style.ink }}>
                      {mode === "binge" ? part.levelLabel : everydayLabel}
                    </span>
                  </div>
                  <div
                    className="h-3.5 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: "#e9e3d8" }}
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width,
                        backgroundColor: style.bar,
                      }}
                    />
                  </div>
                </div>

                <p className="text-[16px] text-[#35443f] leading-relaxed">
                  {mode === "binge" ? part.inBingeEating : part.everydayRole}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compassionate Takeaway */}
      <div className="rounded-2xl bg-[#e6f2ef] px-5 py-4 text-[#0c4a43]">
        <p className="text-[17px] font-semibold leading-relaxed">
          {model.takeaway}
        </p>
      </div>
    </section>
  );
}
