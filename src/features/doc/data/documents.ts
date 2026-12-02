import fs from "fs"
import path from "path"
import { cache } from "react"
import matter from "gray-matter"

import type { SectionId } from "@/config/sections"
import { SECTION_IDS } from "@/config/sections"
import { parseFrontmatter } from "@/features/doc/lib/frontmatter"
import type { Doc, DocPreview } from "@/features/doc/types/document"

const CONTENT_DIR = path.join(process.cwd(), "src/features/doc/content")

/**
 * Reads the MDX files of one section. The folder is the section, so it is never
 * declared in frontmatter, and a section without a folder is simply empty.
 */
function readSection(section: SectionId): Doc[] {
  const dir = path.join(CONTENT_DIR, section)

  if (!fs.existsSync(dir)) {
    return []
  }

  return fs
    .readdirSync(dir)
    .filter((file) => path.extname(file) === ".mdx")
    .map((file) => {
      const { data, content } = matter(
        fs.readFileSync(path.join(dir, file), "utf-8")
      )

      return {
        section,
        slug: path.basename(file, ".mdx"),
        metadata: parseFrontmatter(data, `${section}/${file}`),
        content,
      }
    })
}

const SHOW_DRAFTS = process.env.NODE_ENV !== "production"

// Vercel sets this at build time; a local build is never production here.
const SHOW_TESTING = process.env.VERCEL_ENV !== "production"

/** Every visible doc, pinned first, then newest first. */
export const getAllDocs = cache((): Doc[] =>
  SECTION_IDS.flatMap(readSection)
    .filter((doc) => SHOW_DRAFTS || !doc.metadata.draft)
    .filter((doc) => SHOW_TESTING || !doc.metadata.testing)
    .sort(
      (a, b) =>
        Number(b.metadata.pinned) - Number(a.metadata.pinned) ||
        b.metadata.createdAt.localeCompare(a.metadata.createdAt) ||
        a.slug.localeCompare(b.slug)
    )
)

export function getDocs(section: SectionId) {
  return getAllDocs().filter((doc) => doc.section === section)
}

/** Posts keep their date order; everything else reads alphabetically. */
export function getDocsInReadingOrder(section: SectionId) {
  const docs = getDocs(section)

  return section === "writing" ? docs : docs.toSorted(compareByTitle)
}

export function getDoc(section: SectionId, slug: string) {
  return getDocs(section).find((doc) => doc.slug === slug)
}

export function getDocPreviews(): DocPreview[] {
  return getAllDocs().map(({ section, slug, metadata }) => ({
    section,
    slug,
    title: metadata.title,
  }))
}

export function findNeighbour(docs: Doc[], slug: string) {
  const index = docs.findIndex((doc) => doc.slug === slug)

  return {
    previous: index > 0 ? docs[index - 1] : null,
    next: index >= 0 ? (docs[index + 1] ?? null) : null,
  }
}

function compareByTitle(a: Doc, b: Doc) {
  return (
    Number(b.metadata.pinned) - Number(a.metadata.pinned) ||
    a.metadata.title.localeCompare(b.metadata.title, "en", {
      sensitivity: "base",
    })
  )
}
