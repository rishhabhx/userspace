import { useId } from "react"

import { cn } from "@/lib/utils"
import { renderDiagram } from "@/registry/lib/render-diagram"

export type DiagramProps = {
  /** Mermaid source. */
  chart: string
  /** Shown as a caption, and names the diagram for assistive technology. */
  title?: string
  className?: string
}

/** A Mermaid diagram, rendered to SVG on the server. */
export function Diagram({ chart, title, className }: DiagramProps) {
  const id = useId().replace(/\W/g, "")

  return (
    <figure
      className={cn(
        "not-prose my-5 overflow-x-auto rounded-xl border bg-background p-4",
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
