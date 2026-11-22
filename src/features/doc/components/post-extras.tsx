import Link from "next/link"

import { docHref } from "@/config/sections"
import { Tag } from "@/components/ui/tag"
import { getDocs } from "@/features/doc/data/documents"
import { getReadingTime } from "@/features/doc/lib/reading-time"
import { getRelatedDocs, getSeries } from "@/features/doc/lib/related"
import type { Doc } from "@/features/doc/types/document"

export function PostByline({ doc }: { doc: Doc }) {
  const { createdAt, updatedAt, tags } = doc.metadata

  return (
    <div className="not-prose flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
      <span>
        <time dateTime={createdAt}>{createdAt}</time>
        {updatedAt !== createdAt && (
          <>
            , updated <time dateTime={updatedAt}>{updatedAt}</time>
          </>
        )}
      </span>
      <span>{getReadingTime(doc.content)} min read</span>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
          {tags.map((tag) => (
            <li key={tag} className="flex">
              <Link href={`/writing?tag=${encodeURIComponent(tag)}`}>
                <Tag>{tag}</Tag>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function PostSeries({ doc }: { doc: Doc }) {
  const parts = getSeries(doc, getDocs("writing"))

  if (parts.length < 2) {
    return null
  }

  return (
    <nav
      className="not-prose my-[1.25em] rounded-xl bg-surface p-4 font-sans text-sm inset-ring-1 inset-ring-border/64"
      aria-label="Series"
    >
      <p className="mb-2 font-medium">{doc.metadata.series?.name}</p>
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-muted-foreground">
        {parts.map((part) => (
          <li key={part.slug}>
            {part.slug === doc.slug ? (
              <span className="text-foreground" aria-current="page">
                {part.metadata.title}
              </span>
            ) : (
              <Link
                className="link-underline"
                href={docHref(part.section, part.slug)}
              >
                {part.metadata.title}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function RelatedPosts({ doc }: { doc: Doc }) {
  const related = getRelatedDocs(doc, getDocs("writing"))

  if (related.length === 0) {
    return null
  }

  return (
    <section
      className="screen-line-top p-4"
      aria-labelledby="related-posts-title"
    >
      <h2 id="related-posts-title" className="mb-2 text-sm font-medium">
        Related
      </h2>
      <ul className="flex flex-col gap-1 text-sm">
        {related.map((post) => (
          <li key={post.slug}>
            <Link
              className="text-muted-foreground link-underline"
              href={docHref(post.section, post.slug)}
            >
              {post.metadata.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
