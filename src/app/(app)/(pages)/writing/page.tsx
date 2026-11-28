import { Suspense } from "react"
import type { Metadata } from "next"

import { PostBrowser } from "@/features/blog/components/post-browser"
import { DocList } from "@/features/doc/components/doc-list"
import {
  getSectionMetadata,
  SectionIndex,
} from "@/features/doc/components/section-index"
import { getDocs } from "@/features/doc/data/documents"

export const metadata: Metadata = getSectionMetadata("writing")

export default function Page() {
  const posts = getDocs("writing")

  // Every item is rendered on the server; the client only hides what does not
  // match, so the list works and is indexable without JavaScript.
  const items = posts.map((post) => ({
    slug: post.slug,
    text: `${post.metadata.title} ${post.metadata.description}`,
    tags: post.metadata.tags,
    node: <DocList section="writing" docs={[post]} />,
  }))

  return (
    <SectionIndex
      section="writing"
      list={
        <Suspense fallback={<DocList section="writing" docs={posts} />}>
          <PostBrowser items={items} />
        </Suspense>
      }
    />
  )
}
