import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CIME",
    short_name: "CIME",
    description: "Actualités et analyses CIME",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#dc2626",
    icons: [
      { src: "/logo-cime.jpg", sizes: "192x192", type: "image/jpeg" },
      { src: "/logo-cime.jpg", sizes: "512x512", type: "image/jpeg" },
    ],
  };
}