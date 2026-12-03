import { notFound } from "next/navigation"

import { registryConfig } from "@/config/registry"
import { isSectionId, SECTION_IDS, SECTIONS } from "@/config/sections"
import { SITE_INFO } from "@/config/site"
import { markdownResponse } from "@/lib/markdown-response"
import { getDocsInReadingOrder } from "@/features/doc/data/documents"
import { EMPTY_STATES } from "@/features/doc/data/roadmap"
import { TESTING_NOTICE } from "@/features/doc/lib/frontmatter"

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
  const docs = getDocsInReadingOrder(section)

  const list =
    docs.length > 0
      ? docs
          .map(
            ({ slug, metadata }) =>
              `- [${metadata.title}](${SITE_INFO.url}/${section}/${slug}.md): ${metadata.description}${metadata.testing ? ` ${TESTING_NOTICE}` : ""}`
          )
          .join("\n")
      : EMPTY_STATES[section]

  const install =
    section === "registry" && docs.length > 0
      ? `Install with the shadcn CLI: \`npx shadcn@latest add ${registryConfig.namespace}/<name>\`.\n\n`
      : ""

  return markdownResponse(
    `# ${title}\n\n> ${description}\n\n${install}${list}\n`,
    { negotiated: true }
  )
}
