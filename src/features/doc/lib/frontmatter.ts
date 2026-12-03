import { z } from "zod"

/** Where a package, tool or experiment is in its life. */
export const STATUSES = [
  "planned",
  "experimental",
  "alpha",
  "beta",
  "stable",
  "deprecated",
] as const

export type Status = (typeof STATUSES)[number]

// YAML turns an unquoted 2026-01-31 into a Date; normalize both spellings.
const isoDate = z
  .union([z.date(), z.iso.date()])
  .transform((value) => new Date(value).toISOString().slice(0, 10))

const frontmatterSchema = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
  /** OG image: absolute URL or a path under /public, 1200x630. */
  image: z.string().optional(),
  createdAt: isoDate,
  updatedAt: isoDate,
  /** Visible in development only. */
  draft: z.boolean().default(false),
  /**
   * Under review: on the site, listed apart from the rest, but left out of
   * the registry, the feeds and the home page until it ships.
   */
  testing: z.boolean().default(false),
  pinned: z.boolean().default(false),
  new: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  /** Posts that are read in order. */
  series: z.object({ name: z.string(), order: z.number().int() }).optional(),

  /** Packages, tools and experiments. */
  status: z.enum(STATUSES).optional(),
  /** npm package name; the latest version is read from the npm registry. */
  npm: z.string().optional(),
  /** `owner/name` on GitHub. */
  repo: z.string().optional(),
  demo: z.url().optional(),
  license: z.string().optional(),
  /** e.g. `Node.js >= 22` */
  compatibility: z.array(z.string()).default([]),
})

export type DocMetadata = z.output<typeof frontmatterSchema>

/** Shown wherever a doc with `testing` appears, for people and agents alike. */
export const TESTING_NOTICE =
  "Under review: not in the registry yet, so it can't be installed."

/** Throws with the file name, so a typo in frontmatter fails the build. */
export function parseFrontmatter(data: unknown, file: string): DocMetadata {
  const result = frontmatterSchema.safeParse(data)

  if (!result.success) {
    throw new Error(
      `Invalid frontmatter in ${file}\n${z.prettifyError(result.error)}`
    )
  }

  return result.data
}
