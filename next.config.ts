import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The service worker file must never be served from a cache, so a new
  // version reaches installed apps on their next visit.
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
  },
  // The checker route reads myth cards and saved examples from /content at runtime.
  outputFileTracingIncludes: {
    "/api/check": ["./content/**/*.json"],
  },
};

export default withNextIntl(nextConfig);
