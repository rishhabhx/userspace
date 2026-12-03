import { notFound } from "next/navigation"
import { escapeXml, toISODateSafe } from "@/utils/string"

import {
  docHref,
  isSectionId,
  SECTION_IDS,
  sectionHref,
  SECTIONS,
} from "@/config/sections"
import { SITE_INFO } from "@/config/site"
import { absoluteUrl } from "@/lib/utils"
import { getDocs } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return SECTION_IDS.map((section) => ({ section }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ section: string }> }
) {
  const { section } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  const { title, description } = SECTIONS[section]

  // A feed announces releases, and a component under review is not one yet.
  const items = getDocs(section)
    .filter((doc) => !doc.metadata.testing)
    .map(({ slug, metadata }) => {
      const url = absoluteUrl(docHref(section, slug))
      const date = toISODateSafe(metadata.createdAt)

      return `    <item>
      <title>${escapeXml(metadata.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(metadata.description)}</description>
      ${date ? `<pubDate>${new Date(date).toUTCString()}</pubDate>` : ""}
    </item>`
    })

  const feed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(`${title} | ${SITE_INFO.name}`)}</title>
    <link>${absoluteUrl(sectionHref(section))}</link>
    <description>${escapeXml(description)}</description>
${items.join("\n")}
  </channel>
</rss>`

  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
