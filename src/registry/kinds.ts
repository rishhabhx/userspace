import type { Registry, RegistryItem } from "shadcn/schema"

export type Kind = {
  type: RegistryItem["type"]
  /** Plural, as shown in lists. */
  title: string
  description: string
}

/**
 * Every item type the shadcn registry format can publish, and so everything
 * this registry can. `registry:example` is missing on purpose: examples only
 * drive the previews and are never published.
 *
 * @see https://ui.shadcn.com/docs/registry/registry-item-json
 */
export const KINDS: Kind[] = [
  {
    type: "registry:component",
    title: "Components",
    description: "Finished components, such as a terminal.",
  },
  {
    type: "registry:ui",
    title: "UI primitives",
    description: "Single-file building blocks, such as a button.",
  },
  {
    type: "registry:block",
    title: "Blocks",
    description: "Several files that work together, such as a dashboard.",
  },
  {
    type: "registry:page",
    title: "Pages",
    description: "Whole routes, placed where your framework expects them.",
  },
  {
    type: "registry:hook",
    title: "Hooks",
    description: "React hooks.",
  },
  {
    type: "registry:lib",
    title: "Utilities",
    description: "Plain functions, usable without React.",
  },
  {
    type: "registry:style",
    title: "Styles",
    description: "CSS utilities, animations and global rules.",
  },
  {
    type: "registry:theme",
    title: "Themes",
    description: "Colors and other variables, for light and dark mode.",
  },
  {
    type: "registry:font",
    title: "Fonts",
    description: "A typeface, wired to a CSS variable.",
  },
  {
    type: "registry:base",
    title: "Design systems",
    description: "A whole setup in one command: config, theme and components.",
  },
  {
    type: "registry:file",
    title: "Files",
    description: "Single files, such as an API route or a config file.",
  },
  {
    type: "registry:item",
    title: "Universal items",
    description: "Files for any project, with or without React.",
  },
]

export function getKind(type: RegistryItem["type"]) {
  return KINDS.find((kind) => kind.type === type)
}

/** Published items only. */
export function countByKind(items: Registry["items"], type: Kind["type"]) {
  return items.filter((item) => item.type === type).length
}

/** The list as a Markdown table, shared by the docs page and its `.md`. */
export function kindsTable(items: Registry["items"]) {
  const rows = KINDS.map(({ type, title, description }) => {
    const count = countByKind(items, type)
    return `| ${title} | \`${type}\` | ${description} | ${count > 0 ? count : "none yet"} |`
  })

  return [
    "| Kind | Type | What it is | Here |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n")
}
