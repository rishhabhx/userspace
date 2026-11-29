import type { MetadataRoute } from "next"

import { docHref, SECTION_IDS, sectionHref } from "@/config/sections"
import { absoluteUrl } from "@/lib/utils"
import { getAllDocs } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...SECTION_IDS.map(sectionHref)].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date(),
  }))

  const docs = getAllDocs().map(({ section, slug, metadata }) => ({
    url: absoluteUrl(docHref(section, slug)),
    lastModified: new Date(metadata.updatedAt),
  }))

  return [...pages, ...docs]
}
