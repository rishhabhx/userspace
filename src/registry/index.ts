import type { Registry } from "shadcn/schema"

import { BRAND } from "@/config/site"
import { absoluteUrl } from "@/lib/utils"

import { components } from "./components/_registry"
import { testing } from "./components/_testing"
import { examples } from "./examples/_registry"
import { hooks } from "./hooks/_registry"
import { items } from "./items/_registry"
import { lib } from "./lib/_registry"

/**
 * Everything people can install. A new kind needs a folder with a
 * `_registry.ts` and a line here.
 */
export const publishedItems: Registry["items"] = [
  ...lib,
  ...hooks,
  ...components,
  ...items,
]

/** Components under review: previewed in the docs, never published. */
export const testingItems: Registry["items"] = testing

export const registry = {
  name: BRAND.name,
  homepage: absoluteUrl("/registry"),
  // Examples drive the previews in the docs and are never published.
  items: [...publishedItems, ...testingItems, ...examples],
} satisfies Registry
