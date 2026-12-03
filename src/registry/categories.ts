export type Category = {
  /** As written in an item's `categories`. */
  id: string
  title: string
}

/**
 * The groups the registry is browsed in, in the order they are listed. An
 * item is filed under its first category, so put the one it is best found by
 * first.
 */
export const CATEGORIES: Category[] = [
  { id: "agents", title: "Agents" },
  { id: "voice", title: "Voice calls" },
  { id: "tools", title: "Tool calls" },
  { id: "developer-tools", title: "Developer tools" },
  { id: "layout", title: "Layout" },
  { id: "content", title: "Content" },
  { id: "graphics", title: "Graphics" },
]

// A category missing from the list above still shows, at the end.
const OTHER: Category = { id: "other", title: "Other" }

export type CategoryGroup<T> = Category & { entries: T[] }

/**
 * Splits `entries` by category, in the order of `CATEGORIES`, and leaves out
 * empty groups. Entries keep their order within a group.
 */
export function groupByCategory<T>(
  entries: T[],
  categoryOf: (entry: T) => string | undefined
): CategoryGroup<T>[] {
  const listed = new Set(CATEGORIES.map((category) => category.id))

  return [...CATEGORIES, OTHER]
    .map((category) => ({
      ...category,
      entries: entries.filter((entry) => {
        const id = categoryOf(entry)

        return category === OTHER
          ? id === undefined || !listed.has(id)
          : id === category.id
      }),
    }))
    .filter((group) => group.entries.length > 0)
}
