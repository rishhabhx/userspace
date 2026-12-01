import Link from "next/link"
import { publishedItems } from "@/registry"

import { cn } from "@/lib/utils"
import { countByKind, KINDS } from "@/registry/kinds"

/** Every kind of item the registry can deliver, with what is published. */
export function RegistryKinds() {
  return (
    <section aria-labelledby="registry-kinds-title">
      <div className="screen-line-top screen-line-bottom flex items-baseline justify-between gap-4 p-4">
        <h2 id="registry-kinds-title" className="text-sm/none font-medium">
          What the registry can deliver
        </h2>
        <Link
          className="font-mono text-xs/none text-muted-foreground link-underline"
          href="/docs/registry"
        >
          how it works
        </Link>
      </div>

      <div className="relative overflow-x-clip">
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-line max-sm:hidden"
          aria-hidden
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2">
          {KINDS.map(({ type, title, description }) => {
            const count = countByKind(publishedItems, type)

            return (
              <li
                key={type}
                className={cn(
                  "screen-line-bottom flex flex-col gap-1 px-4 py-3",
                  count === 0 && "text-muted-foreground"
                )}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-sm font-medium">{title}</h3>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {count > 0 ? count : "none yet"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{description}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
