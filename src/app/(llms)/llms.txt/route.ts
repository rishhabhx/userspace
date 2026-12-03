import { SECTION_IDS, SECTIONS } from "@/config/sections"
import { BRAND, SITE_INFO } from "@/config/site"
import { markdownResponse } from "@/lib/markdown-response"
import { getDocsInReadingOrder } from "@/features/doc/data/documents"
import { TESTING_NOTICE } from "@/features/doc/lib/frontmatter"

const sections = SECTION_IDS.map((id) => {
  const docs = getDocsInReadingOrder(id)

  if (docs.length === 0) {
    return null
  }

  const links = docs.map(
    ({ slug, metadata }) =>
      `- [${metadata.title}](${SITE_INFO.url}/${id}/${slug}.md): ${metadata.description}${metadata.testing ? ` ${TESTING_NOTICE}` : ""}`
  )

  return `## ${SECTIONS[id].title}\n\n${links.join("\n")}`
})

const content = `# ${SITE_INFO.name}

> ${SITE_INFO.description} ${BRAND.name}: ${BRAND.description}

- [About](${SITE_INFO.url}/about.md): Who I am and what I work with.
${SECTION_IDS.map((id) => `- [${SECTIONS[id].title}](${SITE_INFO.url}/${id}.md): ${SECTIONS[id].description}`).join("\n")}

${sections.filter(Boolean).join("\n\n")}
`

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return markdownResponse(content, { negotiated: true })
}
