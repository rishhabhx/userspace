import Link from "next/link"
import { publishedItems } from "@/registry"
import { format } from "date-fns"

import type { SectionId } from "@/config/sections"
import { docHref } from "@/config/sections"
import { getReadingTime } from "@/lib/reading-time"
import { cn } from "@/lib/utils"
import type { Doc } from "@/features/doc/types/document"

import { StatusBadge } from "./status-badge"

export function DocList({
  section,
  docs,
  headingAs: Heading = "h2",
}: {
  section: SectionId
  docs: Doc[]
  headingAs?: "h2" | "h3" | "h4"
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
              <DocBadge doc={doc} />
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

/** The kind of a registry item, or the release status of anything else. */
function DocBadge({ doc }: { doc: Doc }) {
  if (doc.metadata.testing) {
    return <TestingBadge />
  }

  const item = publishedItems.find(({ name }) => name === doc.slug)

  if (doc.section === "registry" && item) {
    return (
      <span className="shrink-0 font-mono text-xs text-muted-foreground">
        {item.type.replace("registry:", "")}
      </span>
    )
  }

  return doc.metadata.status && <StatusBadge status={doc.metadata.status} />
}

export function TestingBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-muted-foreground",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
      testing
    </span>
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
