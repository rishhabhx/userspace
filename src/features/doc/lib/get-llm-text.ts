import { format } from "date-fns"
import { remarkHeading } from "fumadocs-core/mdx-plugins/remark-heading"
import { remark } from "remark"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import remarkMdx from "remark-mdx"

import { remarkComponent } from "@/lib/remark-component"
import { remarkTypeTable } from "@/lib/remark-type-table"
import { getDocContent } from "@/features/doc/lib/doc-content"
import { TESTING_NOTICE } from "@/features/doc/lib/frontmatter"
import type { Doc } from "@/features/doc/types/document"

const processor = remark()
  .use(remarkMdx)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkHeading)
  .use(remarkComponent)
  .use(remarkTypeTable)

export async function getLLMText(doc: Doc) {
  const processed = await processor.process({ value: getDocContent(doc) })

  return `# ${doc.metadata.title}

${doc.metadata.description}
${doc.metadata.testing ? `\n${TESTING_NOTICE}\n` : ""}
${processed.value}

Last updated on ${format(new Date(doc.metadata.updatedAt), "MMMM d, yyyy")}`
}
