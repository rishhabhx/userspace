import type { SectionId } from "@/config/sections"
import type { DocMetadata } from "@/features/doc/lib/frontmatter"

export type { DocMetadata }

export type Doc = {
  /** Content folder the file lives in. */
  section: SectionId
  /** MDX filename without extension. */
  slug: string
  /** Parsed and validated frontmatter. */
  metadata: DocMetadata
  /** MDX body without frontmatter. */
  content: string
}

/**
 * Minimal doc data for client components that don't need the full content.
 * Reduces serialization overhead and bundle size.
 */
export type DocPreview = {
  section: SectionId
  slug: string
  title: string
}
