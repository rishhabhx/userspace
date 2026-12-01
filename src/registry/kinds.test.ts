import {
  registryItemSchema,
  registryItemTypeSchema,
  type RegistryItem,
} from "shadcn/schema"
import { describe, expect, it } from "vitest"

import { countByKind, KINDS, kindsTable } from "./kinds"

/** Types that exist in the schema but are never published. */
const UNPUBLISHED = ["registry:example", "registry:internal"]

describe("KINDS", () => {
  // Fails when an upgrade of shadcn adds or removes a type.
  it("covers every published type of the schema", () => {
    const published = registryItemTypeSchema.options.filter(
      (type) => !UNPUBLISHED.includes(type)
    )

    expect(KINDS.map((kind) => kind.type).toSorted()).toEqual(
      published.toSorted()
    )
  })

  it.each(KINDS.map((kind) => kind.type))("accepts a %s item", (type) => {
    const item: Record<string, unknown> = { name: "x", type }

    if (type === "registry:font") {
      item.font = {
        family: "'Inter', sans-serif",
        provider: "google",
        import: "Inter",
        variable: "--font-sans",
      }
    }
    if (type === "registry:file" || type === "registry:page") {
      item.files = [{ path: "x.ts", type, target: "~/x.ts" }]
    }

    expect(registryItemSchema.safeParse(item).error).toBeUndefined()
  })
})

describe("kindsTable", () => {
  it("counts items and is honest about what is missing", () => {
    const items = [{ name: "a", type: "registry:lib" }] as RegistryItem[]
    const table = kindsTable(items)

    expect(countByKind(items, "registry:lib")).toBe(1)
    expect(table).toMatch(/Utilities .* \| 1 \|/)
    expect(table).toMatch(/Themes .* \| none yet \|/)
  })
})
