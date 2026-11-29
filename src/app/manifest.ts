import type { MetadataRoute } from "next"

import { META_THEME_COLORS, SITE_INFO } from "@/config/site"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_INFO.name,
    short_name: SITE_INFO.name,
    description: SITE_INFO.description,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: META_THEME_COLORS.light,
    theme_color: META_THEME_COLORS.light,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon", type: "image/png", sizes: "180x180" },
    ],
  }
}
