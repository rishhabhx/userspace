import { describe, expect, it } from "vitest"

import type { ToolServer } from "./tool-servers"
import { filterServers } from "./tool-servers"

const servers: ToolServer[] = [
  {
    id: "orders",
    name: "orders",
    status: "connected",
    tools: [
      { name: "lookup_order", description: "Find an order by its number." },
      { name: "issue_refund", description: "Refund an order." },
    ],
  },
  {
    id: "calendar",
    name: "calendar",
    status: "connected",
    tools: [{ name: "find_slots", description: "Free appointment slots." }],
  },
]

describe("filterServers", () => {
  it("returns every server for an empty query", () => {
    expect(filterServers(servers, "  ")).toBe(servers)
  })

  it("keeps a whole server when its name matches", () => {
    expect(filterServers(servers, "Calendar")).toEqual([servers[1]])
  })

  it("keeps only the tools that match, by name or description", () => {
    expect(filterServers(servers, "refund")).toEqual([
      { ...servers[0], tools: [servers[0]!.tools[1]] },
    ])
    expect(filterServers(servers, "appointment")).toEqual([servers[1]])
  })

  it("drops servers with nothing that matches", () => {
    expect(filterServers(servers, "github")).toEqual([])
  })
})
