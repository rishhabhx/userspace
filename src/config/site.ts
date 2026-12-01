import type { Metadata, Route } from "next"

import type { NavItem } from "@/types/nav"
import { SECTION_IDS, sectionHref, SECTIONS } from "@/config/sections"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

/**
 * Provisional identity for the open-source libraries and developer tools. The
 * wordmark is drawn from it, so renaming it here is enough.
 */
const BRAND_WORDS = ["user", "space"]

export const BRAND = {
  name: BRAND_WORDS.join(""),
  /** Guide lines mark the first letter of each word in the header. */
  words: BRAND_WORDS,
  /** Scope of the npm packages; `@userspace` is taken on npm. */
  npmScope: "@userspace-dev",
  description: "Open-source components, packages and developer tools.",
}

export const SITE_INFO = {
  name: USER.displayName,
  url: process.env.NEXT_PUBLIC_APP_URL || "https://crimzon.dev",
  description: `${USER.jobTitle}. ${USER.bio}.`,
  keywords: USER.keywords,
}

export function ogImageUrl(title: string, description?: string) {
  const params = new URLSearchParams({ title })
  if (description) {
    params.set("description", description)
  }
  return `/og/simple?${params}`
}

// Metadata merges shallowly, so a page's openGraph must spread this to keep it.
export const SITE_OPEN_GRAPH = {
  siteName: SITE_INFO.name,
  url: "/",
  type: "profile",
  locale: "en_US",
  firstName: USER.firstName,
  lastName: USER.lastName,
  images: [
    {
      url: ogImageUrl(SITE_INFO.name, SITE_INFO.description),
      width: 1200,
      height: 630,
      alt: SITE_INFO.name,
    },
  ],
} satisfies Metadata["openGraph"]

/** `owner/name` of the public repository. Null hides every source-code link. */
export const SOURCE_REPO: string | null =
  process.env.NEXT_PUBLIC_SOURCE_REPO || null

export const SOURCE_URL = SOURCE_REPO
  ? `https://github.com/${SOURCE_REPO}`
  : null

/** Branch that source and license links point at. */
export const SOURCE_BRANCH = "master"

export const LICENSE = {
  name: "MIT License",
  url: SOURCE_URL ? `${SOURCE_URL}/blob/${SOURCE_BRANCH}/LICENSE` : null,
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}

/** Docs stays out of the header, which has room for five items. */
export const MAIN_NAV: NavItem<Route>[] = SECTION_IDS.filter(
  (id) => id !== "docs"
).map((id) => ({ title: SECTIONS[id].title, href: sectionHref(id) }))

export const MOBILE_NAV: NavItem<Route>[] = [
  { title: "Home", href: "/" },
  ...SECTION_IDS.map((id) => ({
    title: SECTIONS[id].title,
    href: sectionHref(id),
  })),
]

/**
 * Shows the contribution graph on the home page. Off by default: it sends the
 * GitHub handle to a third-party API at build time.
 */
const SHOW_GITHUB_CONTRIBUTIONS = false

export const GITHUB_USERNAME = SHOW_GITHUB_CONTRIBUTIONS
  ? (SOCIAL_LINKS.find((link) => link.name === "github")?.handle ?? null)
  : null

export const X_HANDLE = SOCIAL_LINKS.find((link) => link.name === "x")?.handle
