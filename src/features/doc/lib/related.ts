import type { Doc } from "@/features/doc/types/document"

/** Other docs sharing the most tags, ties broken by recency. */
export function getRelatedDocs(doc: Doc, candidates: Doc[], max = 3) {
  const tags = new Set(doc.metadata.tags)

  return candidates
    .filter(
      (candidate) =>
        candidate.slug !== doc.slug || candidate.section !== doc.section
    )
    .map((candidate) => ({
      candidate,
      shared: candidate.metadata.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.candidate.metadata.createdAt.localeCompare(
          a.candidate.metadata.createdAt
        )
    )
    .slice(0, max)
    .map(({ candidate }) => candidate)
}

/** Every part of the series `doc` belongs to, in order. */
export function getSeries(doc: Doc, candidates: Doc[]) {
  const name = doc.metadata.series?.name

  if (!name) {
    return []
  }

  return candidates
    .filter((candidate) => candidate.metadata.series?.name === name)
    .toSorted(
      (a, b) =>
        (a.metadata.series?.order ?? 0) - (b.metadata.series?.order ?? 0)
    )
}
