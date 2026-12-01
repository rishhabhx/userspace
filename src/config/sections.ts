import type { Route } from "next"

export type Section = {
  title: string
  /** Singular noun, used in labels such as "Previous post". */
  itemLabel: string
  /** Links to the whole section from the home page. */
  allLabel: string
  heading: string
  description: string
  /** Second key of the `g` chord, e.g. `g` then `c`. */
  shortcut: string
}

/**
 * Every content section of the site. Routes, navigation, shortcuts, the command
 * menu, the sitemap and llms.txt all derive from this list, and each id is also
 * the content folder under `src/features/doc/content/`.
 */
export const SECTIONS = {
  registry: {
    title: "Registry",
    itemLabel: "item",
    allLabel: "All items",
    heading: "A registry for developer tools.",
    description:
      "React components, utilities and config you copy into your project and own, through a shadcn registry.",
    shortcut: "r",
  },
  packages: {
    title: "Packages",
    itemLabel: "package",
    allLabel: "All packages",
    heading: "Small, versioned libraries.",
    description: "Independent libraries you install as dependencies.",
    shortcut: "p",
  },
  tools: {
    title: "Tools",
    itemLabel: "tool",
    allLabel: "All tools",
    heading: "Standalone developer tools.",
    description: "CLI and TUI applications, dashboards and debuggers.",
    shortcut: "t",
  },
  lab: {
    title: "Lab",
    itemLabel: "experiment",
    allLabel: "All experiments",
    heading: "Experiments in the open.",
    description:
      "Small engineering experiments that may become components, packages or tools, or may not.",
    shortcut: "l",
  },
  writing: {
    title: "Writing",
    itemLabel: "post",
    allLabel: "All posts",
    heading: "Notes on how systems work.",
    description:
      "Engineering internals, backend architecture, distributed systems, coding agents, developer tooling and systems programming.",
    shortcut: "w",
  },
  docs: {
    title: "Docs",
    itemLabel: "page",
    allLabel: "All docs",
    heading: "Documentation.",
    description: "What the registry can do, and how this site is put together.",
    shortcut: "d",
  },
} as const satisfies Record<string, Section>

export type SectionId = keyof typeof SECTIONS

export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[]

export function isSectionId(value: string): value is SectionId {
  return Object.hasOwn(SECTIONS, value)
}

export function sectionHref(section: SectionId) {
  return `/${section}` as Route
}

export function docHref(section: SectionId, slug: string) {
  return `/${section}/${slug}` as Route
}
