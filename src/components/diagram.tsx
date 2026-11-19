import { useId } from "react"

import { renderDiagram } from "@/lib/render-diagram"
import { cn } from "@/lib/utils"

/** A Mermaid diagram, rendered to SVG on the server. */
export function Diagram({
  chart,
  title,
  className,
}: {
  chart: string
  title?: string
  className?: string
}) {
  const id = useId().replace(/\W/g, "")

  return (
    <figure
      className={cn(
        "not-prose my-[1.25em] overflow-x-auto rounded-xl border border-line bg-background p-4",
        className
      )}
    >
      <div
        data-diagram=""
        className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
        role="img"
        aria-label={title ?? "Diagram"}
        dangerouslySetInnerHTML={{ __html: renderDiagram(chart, id) }}
      />
      {title && (
        <figcaption className="mt-3 text-center text-sm text-muted-foreground">
          {title}
        </figcaption>
      )}
    </figure>
  )
}
