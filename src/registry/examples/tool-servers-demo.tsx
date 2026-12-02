import type { ToolServer } from "@/registry/components/tool-servers"
import { ToolServers } from "@/registry/components/tool-servers"

/** Made-up servers, written by hand. */
const SERVERS: ToolServer[] = [
  {
    id: "orders",
    name: "orders",
    transport: "http",
    status: "connected",
    tools: [
      {
        name: "lookup_order",
        description: "Find an order by its number.",
        inputs: [
          { name: "order_id", type: "string", required: true },
          {
            name: "include",
            type: "string[]",
            description: "Such as tracking or items",
          },
        ],
        lastCall: { ok: true, ms: 412, when: "2m ago" },
      },
      {
        name: "issue_refund",
        description: "Refund an order to the card it was paid with.",
        inputs: [
          { name: "order_id", type: "string", required: true },
          { name: "amount", type: "number", required: true },
          { name: "reason", type: "string" },
        ],
      },
    ],
  },
  {
    id: "calendar",
    name: "calendar",
    transport: "http",
    status: "connected",
    tools: [
      {
        name: "find_slots",
        description: "Free appointment slots in a date range.",
        inputs: [
          { name: "from", type: "date", required: true },
          { name: "to", type: "date", required: true },
        ],
        lastCall: { ok: false, ms: 3000, when: "14m ago", error: "Timed out" },
      },
      {
        name: "book_slot",
        inputs: [
          { name: "slot_id", type: "string", required: true },
          { name: "name", type: "string", required: true },
        ],
      },
    ],
  },
  {
    id: "files",
    name: "files",
    transport: "stdio",
    status: "connecting",
    tools: [],
  },
  {
    id: "crm",
    name: "crm",
    transport: "sse",
    status: "error",
    error: "Connection refused",
    tools: [],
  },
]

export default function ToolServersDemo() {
  return (
    <ToolServers
      className="w-full max-w-xl"
      servers={SERVERS}
      defaultOpen={["orders"]}
    />
  )
}
