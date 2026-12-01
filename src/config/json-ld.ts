import avatar from "@/assets/images/avatar.jpg"
import type { Person } from "schema-dts"

import { SITE_INFO } from "@/config/site"
import { absoluteUrl } from "@/lib/utils"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

/**
 * Stable @id anchors so search engines can merge JSON-LD nodes across separate
 * <script> blocks (and pages) into a single entity. The "#fragment" keeps each
 * node id distinct from the page URL itself.
 */
export const JSON_LD_ID = {
  website: `${SITE_INFO.url}/#website`,
  person: `${SITE_INFO.url}/#person`,
} as const

export const personJsonLd: Person = {
  "@type": "Person",
  "@id": JSON_LD_ID.person,
  name: USER.displayName,
  givenName: USER.firstName,
  familyName: USER.lastName,
  description: SITE_INFO.description,
  jobTitle: USER.jobTitle,
  image: absoluteUrl(avatar.src),
  url: SITE_INFO.url,
  // Public profiles opt in via their `sameAs` flag.
  sameAs: SOCIAL_LINKS.filter((link) => link.sameAs).map((link) => link.href),
}
