import type { SectionId } from "@/config/sections"
import { groupRegistryDocs } from "@/features/doc/lib/registry-groups"
import type { Doc } from "@/features/doc/types/document"

import { DocList } from "./doc-list"

/**
 * Registry docs under a label per category; other sections stay one list.
 * `level` is the heading level of the labels, and the docs sit one below.
 */
export function CategorizedDocList({
  section,
  docs,
  level = 2,
}: {
  section: SectionId
  docs: Doc[]
  level?: 2 | 3
}) {
  if (section !== "registry") {
    return <DocList section={section} docs={docs} headingAs={`h${level}`} />
  }

  const Heading = `h${level}` as const

  return groupRegistryDocs(docs).map((group) => (
    <div key={group.id}>
      <div className="screen-line-bottom flex items-baseline justify-between gap-4 px-4 py-2.5 font-mono text-xs/none text-muted-foreground">
        <Heading>{group.title}</Heading>
        {/* The list announces its own length, so this is for the eye only. */}
        <span className="tabular-nums" aria-hidden>
          {group.entries.length}
        </span>
      </div>
      <DocList
        section={section}
        docs={group.entries}
        headingAs={level === 2 ? "h3" : "h4"}
      />
    </div>
  ))
}
