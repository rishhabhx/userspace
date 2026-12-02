"use client"

import * as React from "react"
import { ChevronRightIcon, SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type ToolInput = {
  name: string
  /** Such as `string`, `number` or `string[]`. */
  type: string
  required?: boolean
  description?: string
}

export type ServerTool = {
  name: string
  description?: string
  inputs?: ToolInput[]
  lastCall?: {
    ok: boolean
    /** Milliseconds. */
    ms?: number
    /** Such as "2m ago". */
    when?: string
    error?: string
  }
}

export type ToolServer = {
  id: string
  name: string
  transport?: "stdio" | "http" | "sse"
  status: "connected" | "connecting" | "error" | "disabled"
  error?: string
  tools: ServerTool[]
}

export type ToolServersOptions = {
  servers: ToolServer[]
  /** Ids of servers that start open. */
  defaultOpen?: string[]
  label?: string
  className?: string
}

const DOTS: Record<ToolServer["status"], string> = {
  connected: "bg-emerald-500",
  connecting: "bg-amber-500 motion-safe:animate-pulse",
  error: "bg-red-500",
  disabled: "border border-muted-foreground/50",
}

/** The tool servers an agent is connected to, their tools, and how each last went. */
export function ToolServers({
  servers,
  defaultOpen = [],
  label = "Tool servers",
  className,
}: ToolServersOptions) {
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(() => new Set(defaultOpen))
  const [openTool, setOpenTool] = React.useState<string | null>(null)
  const searchId = React.useId()

  const shown = filterServers(servers, query)
  const searching = query.trim() !== ""
  const toolCount = servers.reduce(
    (sum, server) => sum + server.tools.length,
    0
  )

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })

  return (
    <section
      data-slot="tool-servers"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-medium">
          {label}
          <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
            {servers.length} servers · {toolCount} tools
          </span>
        </span>
        <div className="flex h-8 items-center gap-2 rounded-md border px-2.5 focus-within:ring-2 focus-within:ring-ring/50">
          <SearchIcon aria-hidden className="size-3.5 text-muted-foreground" />
          <label htmlFor={searchId} className="sr-only">
            Find a tool
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder="Find a tool..."
            onChange={(event) => setQuery(event.target.value)}
            className="w-36 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
        </div>
      </header>

      <ul className="m-0 flex list-none flex-col divide-y rounded-lg border p-0">
        {shown.map((server) => {
          const expanded = searching || open.has(server.id)
          const listId = `${searchId}-${server.id}`

          return (
            <li key={server.id}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => toggle(server.id)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <ChevronRightIcon
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                    expanded && "rotate-90"
                  )}
                />
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    DOTS[server.status]
                  )}
                />
                <span className="min-w-0 truncate font-medium">
                  {server.name}
                  <span className="sr-only">, {server.status}</span>
                </span>
                {server.transport && (
                  <span className="rounded-sm border px-1 font-mono text-[0.625rem] text-muted-foreground">
                    {server.transport}
                  </span>
                )}
                <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                  {server.tools.length} tools
                </span>
              </button>

              {server.status === "error" && server.error && (
                <p className="m-0 px-3 pb-2.5 pl-11 font-mono text-xs text-red-600 dark:text-red-400">
                  {server.error}
                </p>
              )}

              <ul
                id={listId}
                hidden={!expanded}
                className="m-0 list-none border-t bg-muted/20 p-0"
              >
                {server.tools.map((tool) => {
                  const key = `${server.id}/${tool.name}`
                  const detailOpen = openTool === key
                  const detailId = `${searchId}-${key}`

                  return (
                    <li key={tool.name} className="border-b last:border-b-0">
                      <button
                        type="button"
                        aria-expanded={detailOpen}
                        aria-controls={detailId}
                        onClick={() => setOpenTool(detailOpen ? null : key)}
                        className="flex w-full items-center gap-2.5 py-2 pr-3 pl-11 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
                      >
                        <span className="grid min-w-0 flex-1 leading-tight">
                          <span className="truncate font-mono text-xs">
                            {tool.name}
                          </span>
                          {tool.description && (
                            <span className="truncate text-xs text-muted-foreground">
                              {tool.description}
                            </span>
                          )}
                        </span>
                        {tool.lastCall && <LastCall call={tool.lastCall} />}
                      </button>

                      <div
                        id={detailId}
                        hidden={!detailOpen}
                        className="flex flex-col gap-2 pr-3 pb-3 pl-11"
                      >
                        {tool.inputs && tool.inputs.length > 0 ? (
                          <table className="w-full border-collapse text-xs">
                            <caption className="sr-only">
                              Inputs of {tool.name}
                            </caption>
                            <thead>
                              <tr className="text-left text-muted-foreground">
                                <th className="py-1 pr-3 font-normal">Input</th>
                                <th className="py-1 pr-3 font-normal">Type</th>
                                <th className="py-1 font-normal max-sm:hidden">
                                  About
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {tool.inputs.map((input) => (
                                <tr key={input.name} className="border-t">
                                  <td className="py-1 pr-3 font-mono">
                                    {input.name}
                                    {input.required && (
                                      <span
                                        className="text-red-500"
                                        title="Required"
                                      >
                                        *
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-1 pr-3 font-mono text-muted-foreground">
                                    {input.type}
                                  </td>
                                  <td className="py-1 text-muted-foreground max-sm:hidden">
                                    {input.description}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Takes no input.
                          </span>
                        )}
                        {tool.lastCall?.error && (
                          <p className="m-0 font-mono text-xs text-red-600 dark:text-red-400">
                            Last error: {tool.lastCall.error}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
                {server.tools.length === 0 && (
                  <li className="py-2 pl-11 text-xs text-muted-foreground">
                    No tools listed.
                  </li>
                )}
              </ul>
            </li>
          )
        })}
        {shown.length === 0 && (
          <li className="px-3 py-6 text-center text-xs text-muted-foreground">
            No tool matches “{query}”.
          </li>
        )}
      </ul>
    </section>
  )
}

function LastCall({ call }: { call: NonNullable<ServerTool["lastCall"]> }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          call.ok ? "bg-emerald-500" : "bg-red-500"
        )}
      />
      <span className="sr-only">Last call {call.ok ? "worked" : "failed"}</span>
      {call.ms !== undefined && <span>{call.ms}ms</span>}
      {call.when && <span className="max-sm:hidden">{call.when}</span>}
    </span>
  )
}

/**
 * Servers with the tools that match the query by name or description. A
 * server whose own name matches keeps all its tools.
 */
export function filterServers(servers: ToolServer[], query: string) {
  const needle = query.trim().toLowerCase()

  if (!needle) {
    return servers
  }

  return servers.flatMap((server) => {
    if (server.name.toLowerCase().includes(needle)) {
      return [server]
    }

    const tools = server.tools.filter((tool) =>
      `${tool.name} ${tool.description ?? ""}`.toLowerCase().includes(needle)
    )

    return tools.length > 0 ? [{ ...server, tools }] : []
  })
}
