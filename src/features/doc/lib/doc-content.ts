import { publishedItems } from "@/registry"

import { registryConfig } from "@/config/registry"
import { LICENSE, SITE_INFO } from "@/config/site"
import { kindsTable } from "@/registry/kinds"
import type { Doc } from "@/features/doc/types/document"

const LICENSE_SECTION = `## License and usage

- Free to use and modify in both personal and commercial projects.
- Attribution is appreciated but not required.
- Released under the ${LICENSE.url ? `[${LICENSE.name}](${LICENSE.url})` : LICENSE.name}.`

/** Names that come from config, so renaming the brand never touches content. */
const PLACEHOLDERS: Record<string, string> = {
  "{{namespace}}": registryConfig.namespace,
  "{{site}}": SITE_INFO.url,
  "{{kinds}}": kindsTable(publishedItems),
}

/**
 * The MDX body as rendered. Registry items get the license section as Markdown, not
 * JSX, so the heading has an anchor, a TOC entry and a place in the .md route.
 */
export function getDocContent(doc: Doc) {
  const content =
    doc.section === "registry"
      ? `${doc.content.trimEnd()}\n\n${LICENSE_SECTION}\n`
      : doc.content

  return content.replace(
    /\{\{\w+\}\}/g,
    (placeholder) => PLACEHOLDERS[placeholder] ?? placeholder
  )
}
