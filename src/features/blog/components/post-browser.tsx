"use client"

import { XIcon } from "lucide-react"
import { useQueryState } from "nuqs"
import { useHotkeys } from "react-hotkeys-hook"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Tag } from "@/components/ui/tag"
import { SearchIcon } from "@/components/icons"

import { matchesPost } from "../lib/match-post"

type PostBrowserItem = {
  slug: string
  text: string
  tags: string[]
  node: React.ReactNode
}

export function PostBrowser({ items }: { items: PostBrowserItem[] }) {
  const [query, setQuery] = useQueryState("q", { defaultValue: "" })
  const [tag, setTag] = useQueryState("tag")

  useHotkeys("esc", () => setQuery(null), { enableOnFormTags: true })

  const tags = [...new Set(items.flatMap((item) => item.tags))].sort()
  const matches = items.filter((item) => matchesPost(item, { query, tag }))

  return (
    <>
      <div className="screen-line-bottom -mx-px flex flex-col gap-2 p-2">
        <InputGroup className="rounded-none border-foreground bg-background text-foreground shadow-none has-[[data-slot=input-group-control]:focus-visible]:border-foreground dark:border-muted-foreground dark:bg-background">
          <InputGroupInput
            placeholder="Search writing…"
            aria-label="Search writing"
            value={query}
            onChange={(event) => setQuery(event.target.value || null)}
          />

          <InputGroupAddon className="text-foreground" align="inline-start">
            <SearchIcon />
          </InputGroupAddon>

          <InputGroupAddon
            className="pr-2.25 data-[disabled=true]:hidden"
            align="inline-end"
            data-disabled={!query}
          >
            <InputGroupButton
              className="rounded-none border-none"
              size="icon-xs"
              title="Clear"
              aria-label="Clear"
              onClick={() => setQuery(null)}
            >
              <XIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>

        {tags.length > 0 && (
          <ul
            className="flex flex-wrap gap-1.5 px-2"
            aria-label="Filter by tag"
          >
            {tags.map((name) => (
              <li key={name} className="flex">
                <button
                  type="button"
                  className="aria-pressed:*:bg-foreground aria-pressed:*:text-background"
                  aria-pressed={name === tag}
                  onClick={() => setTag(name === tag ? null : name)}
                >
                  <Tag>{name}</Tag>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {matches.map((item) => (
        <div key={item.slug}>{item.node}</div>
      ))}

      <p
        className="p-4 font-mono text-sm text-muted-foreground empty:hidden"
        role="status"
      >
        {matches.length === 0 ? "No posts match." : null}
      </p>
    </>
  )
}
