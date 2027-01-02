import type { MetadataRoute } from "next";

// Web app manifest (served at /manifest.webmanifest). Icons are made from
// src/app/icon.svg (public/icons). The service worker is public/sw.js.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MythFix",
    short_name: "MythFix",
    description: "Health myths checked against WHO and NHS guidance, in English, Uzbek, Russian, Hausa and Yoruba.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: "#0e6359",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
