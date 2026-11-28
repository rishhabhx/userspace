type Searchable = { text: string; tags: string[] }

type Filter = { query: string; tag: string | null }

/** Every word of the query has to appear; the tag, when set, has to match. */
export function matchesPost(post: Searchable, { query, tag }: Filter) {
  if (tag && !post.tags.includes(tag)) {
    return false
  }

  const haystack = `${post.text} ${post.tags.join(" ")}`.toLowerCase()

  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}
