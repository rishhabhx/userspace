import type { NextConfig } from "next"

import { SECTION_IDS } from "./src/config/sections"

const sections = SECTION_IDS.join("|")

const acceptsMarkdown = {
  type: "header" as const,
  key: "accept",
  value: "(?<accept>.*text/markdown.*)",
}

const nextConfig: NextConfig = {
  /**
   * Stamped once per build and inlined. Reading the clock at render time would
   * instead report whenever a page was regenerated, which drifts on the ISR
   * routes and disagrees with the fully static ones.
   */
  env: {
    BUILD_TIMESTAMP: new Date().toISOString(),
  },
  reactStrictMode: true,
  typedRoutes: true,
  transpilePackages: ["next-mdx-remote"],
  devIndicators: false,
  images: {
    qualities: [75, 100],
  },
  compiler:
    process.env.NODE_ENV === "production"
      ? {
          removeConsole: {
            exclude: ["error"],
          },
        }
      : undefined,
  // The registry used to live at /components.
  async redirects() {
    return [
      {
        source: "/components/:path*",
        destination: "/registry/:path*",
        permanent: true,
      },
      {
        source: "/components.md",
        destination: "/registry.md",
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return {
      // beforeFiles so these run before prerendered pages are served;
      // afterFiles rewrites never fire for SSG pages on Vercel, which
      // silently breaks Accept-based markdown negotiation in production
      beforeFiles: [
        {
          source: `/:section(${sections}).md`,
          destination: "/section.md/:section",
        },
        {
          source: `/:section(${sections})`,
          destination: "/section.md/:section",
          has: [acceptsMarkdown],
        },
        {
          source: `/:section(${sections})/:slug.md`,
          destination: "/doc.md/:section/:slug",
        },
        {
          source: `/:section(${sections})/:slug((?!rss$)[^/]+)`,
          destination: "/doc.md/:section/:slug",
          has: [acceptsMarkdown],
        },
        {
          source: "/index.md",
          destination: "/llms.txt",
        },
        {
          source: "/",
          destination: "/llms.txt",
          has: [acceptsMarkdown],
        },
      ],
      afterFiles: [
        {
          source: "/rss",
          destination: "/writing/rss",
        },
      ],
      // Agents get a Markdown 404 instead of the HTML page, for unknown
      // .md doc URLs and for any missing path requested as Markdown.
      fallback: [
        {
          source: "/doc.md/:section/:slug",
          destination: "/not-found.md",
        },
        {
          source: "/:path*",
          destination: "/not-found.md",
          has: [acceptsMarkdown],
        },
      ],
    }
  },
}

export default nextConfig
