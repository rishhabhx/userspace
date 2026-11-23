import Link from "next/link"
import { format } from "date-fns"

import type { SectionId } from "@/config/sections"
import { docHref } from "@/config/sections"
import { getReadingTime } from "@/features/doc/lib/reading-time"
import type { Doc } from "@/features/doc/types/document"

import { StatusBadge } from "./status-badge"

export function DocList({
  section,
  docs,
  headingAs: Heading = "h2",
}: {
  section: SectionId
  docs: Doc[]
  headingAs?: "h2" | "h3"
}) {
  return (
    <ul>
      {docs.map((doc) => (
        <li
          key={doc.slug}
          className="screen-line-bottom relative flex flex-col gap-1 p-4 transition-[background-color] ease-out focus-within:bg-accent-muted hover:bg-accent-muted"
        >
          <div className="flex items-baseline justify-between gap-4">
            <Heading className="text-base/6 font-medium text-balance">
              <Link className="outline-none" href={docHref(section, doc.slug)}>
                <span className="absolute inset-0" aria-hidden />
                {doc.metadata.title}
              </Link>
            </Heading>

            {section === "writing" ? (
              <PostMeta doc={doc} />
            ) : (
              doc.metadata.status && (
                <StatusBadge status={doc.metadata.status} />
              )
            )}
          </div>

          <p className="text-sm text-pretty text-muted-foreground">
            {doc.metadata.description}
          </p>
        </li>
      ))}
    </ul>
  )
}

function PostMeta({ doc }: { doc: Doc }) {
  const { createdAt } = doc.metadata

  return (
    <dl className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums">
      <div>
        <dt className="sr-only">Published on</dt>
        <dd>
          <time dateTime={createdAt}>
            {format(new Date(createdAt), "d MMM yyyy")}
          </time>
        </dd>
      </div>
      <div className="max-sm:hidden">
        <dt className="sr-only">Reading time</dt>
        <dd>{getReadingTime(doc.content)} min</dd>
      </div>
    </dl>
  )
}
