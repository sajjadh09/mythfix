import type { CategoryContent } from "./types";

export const CATEGORY_THEMES: Record<
  CategoryContent["colorTheme"],
  { bg: string; ink: string; softBg: string }
> = {
  teal: { bg: "#e4f2ef", ink: "#0e6359", softBg: "#f2f8f7" },
  sage: { bg: "#eaf3e7", ink: "#356433", softBg: "#f4f8f2" },
  amber: { bg: "#fbf0dd", ink: "#8f5810", softBg: "#fdf8ee" },
  rose: { bg: "#f9eaee", ink: "#963b52", softBg: "#fcf4f6" },
  sky: { bg: "#e6f1f8", ink: "#1f5a80", softBg: "#f2f7fb" },
  coral: { bg: "#fbece7", ink: "#9c3e27", softBg: "#fdf5f2" },
  mint: { bg: "#e5f4f1", ink: "#12665c", softBg: "#f1f9f7" },
};
