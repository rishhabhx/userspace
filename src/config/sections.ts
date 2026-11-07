import type { Route } from "next"

export type Section = {
  title: string
  /** Singular noun, used in labels such as "Previous component". */
  itemLabel: string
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
  components: {
    title: "Components",
    itemLabel: "component",
    heading: "Components for developer tools.",
    description:
      "Editable React components for developer tools, AI applications and infrastructure dashboards, distributed through a shadcn registry.",
    shortcut: "c",
  },
  packages: {
    title: "Packages",
    itemLabel: "package",
    heading: "Small, versioned libraries.",
    description:
      "Independently versioned TypeScript libraries published to npm.",
    shortcut: "p",
  },
  tools: {
    title: "Tools",
    itemLabel: "tool",
    heading: "Standalone developer tools.",
    description: "CLI and TUI applications, dashboards and debuggers.",
    shortcut: "t",
  },
  lab: {
    title: "Lab",
    itemLabel: "experiment",
    heading: "Experiments in the open.",
    description:
      "Small engineering experiments that may become components, packages or tools, or may not.",
    shortcut: "l",
  },
  writing: {
    title: "Writing",
    itemLabel: "post",
    heading: "Notes on how systems work.",
    description:
      "Engineering internals, backend architecture, distributed systems, coding agents, developer tooling and systems programming.",
    shortcut: "w",
  },
  docs: {
    title: "Docs",
    itemLabel: "page",
    heading: "Documentation.",
    description: "How to use the registry, and how this site is put together.",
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
