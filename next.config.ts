import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The checker route reads myth cards and saved examples from /content at runtime.
  outputFileTracingIncludes: {
    "/api/check": ["./content/**/*.json"],
  },
};

export default withNextIntl(nextConfig);
