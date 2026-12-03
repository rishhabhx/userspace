import { registry } from "@/registry"

import { groupByCategory } from "@/registry/categories"
import type { Doc } from "@/features/doc/types/document"

// A registry doc is named after the item it documents.
const CATEGORY_BY_NAME = new Map(
  registry.items.map((item) => [item.name, item.categories?.[0]])
)

/** Registry docs grouped by the category of the item each one documents. */
export function groupRegistryDocs(docs: Doc[]) {
  return groupByCategory(docs, (doc) => CATEGORY_BY_NAME.get(doc.slug))
}
