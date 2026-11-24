import type { Registry } from "shadcn/schema"

import { BRAND } from "@/config/site"
import { absoluteUrl } from "@/lib/utils"

import { components } from "./components/_registry"
import { examples } from "./examples/_registry"
import { hooks } from "./hooks/_registry"
import { lib } from "./lib/_registry"

export const registry = {
  name: BRAND.name,
  homepage: absoluteUrl("/components"),
  items: [
    ...lib,
    ...hooks,
    ...components,

    // Previews for the documentation; never published.
    ...examples,
  ],
} satisfies Registry
