import { registry } from "@/registry"
import { getRegistryItemUrl } from "@/utils/registry"
import type { RegistryItem } from "shadcn/schema"
import { describe, expect, it } from "vitest"

import { getDocs } from "@/features/doc/data/documents"
import {
  getDocDependencies,
  getDocDependencyLines,
} from "@/features/doc/lib/doc-dependencies"

function createItem(item: Partial<RegistryItem> & { name: string }) {
  return { type: "registry:component", ...item } as RegistryItem
}

describe("getDocDependencies", () => {
  it("flattens packages through local items, not registry dependencies", () => {
    const items = [
      createItem({
        name: "alpha",
        dependencies: ["motion"],
        registryDependencies: [getRegistryItemUrl("beta")],
      }),
      createItem({
        name: "beta",
        dependencies: ["motion", "jotai"],
        devDependencies: ["@types/jotai"],
        registryDependencies: ["button"],
      }),
    ]

    const { packages, registryItems } = getDocDependencies("alpha", items)

    expect(packages.map(({ name }) => name)).toEqual([
      "motion",
      "jotai",
      "@types/jotai",
    ])
    expect(packages[0].href).toBe("https://www.npmjs.com/package/motion")
    expect(registryItems.map(({ name }) => name)).toEqual(["beta"])
  })

  it("does not recurse forever on circular registry dependencies", () => {
    const items = [
      createItem({
        name: "alpha",
        registryDependencies: [getRegistryItemUrl("beta")],
      }),
      createItem({
        name: "beta",
        dependencies: ["jotai"],
        registryDependencies: [getRegistryItemUrl("alpha")],
      }),
    ]

    const { packages } = getDocDependencies("alpha", items)

    expect(packages.map(({ name }) => name)).toEqual(["jotai"])
  })

  it("links a pinned package to its npm page without the version", () => {
    const items = [
      createItem({
        name: "alpha",
        dependencies: ["@c15t/nextjs@^1.8.3", "p5@^1.9.4"],
      }),
    ]

    const { packages } = getDocDependencies("alpha", items)

    expect(packages).toEqual([
      {
        name: "@c15t/nextjs@^1.8.3",
        href: "https://www.npmjs.com/package/@c15t/nextjs",
      },
      { name: "p5@^1.9.4", href: "https://www.npmjs.com/package/p5" },
    ])
  })

  it("links each kind of registry dependency", () => {
    const items = [
      createItem({
        name: "alpha",
        registryDependencies: [
          "button",
          getRegistryItemUrl("local"),
          "@acme/marquee",
        ],
      }),
      createItem({ name: "local" }),
    ]

    const { registryItems } = getDocDependencies("alpha", items)

    expect(registryItems).toEqual([
      {
        name: "button",
        href: "https://ui.shadcn.com/docs/components/base/button",
      },
      { name: "local", href: "/components/local" },
      { name: "@acme/marquee" },
    ])
  })
})

describe("getDocDependencyLines", () => {
  it("writes one line per non-empty group", () => {
    const items = [
      createItem({
        name: "alpha",
        dependencies: ["motion", "jotai"],
        registryDependencies: ["button"],
      }),
      createItem({ name: "beta", registryDependencies: ["button"] }),
    ]

    expect(getDocDependencyLines("alpha", items)).toEqual([
      "Dependencies: motion, jotai",
      "Registry dependencies: button",
    ])
    expect(getDocDependencyLines("beta", items)).toEqual([
      "Registry dependencies: button",
    ])
  })
})

describe("component docs", () => {
  // A typo hides the block silently, and a copied doc would show another
  // component's dependencies.
  it("each point DocDependencies at one of their own registry items", () => {
    const invalidDocs = getDocs("components")
      .filter((doc) => {
        const name = doc.content.match(
          /<DocDependencies name="([^"]+)" \/>/
        )?.[1]

        return name !== doc.slug || !registry.items.some((i) => i.name === name)
      })
      .map((doc) => doc.slug)

    expect(invalidDocs).toEqual([])
  })
})
