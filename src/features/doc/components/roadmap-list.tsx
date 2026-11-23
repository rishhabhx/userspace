import type { RoadmapItem } from "@/features/doc/data/roadmap"

export function RoadmapList({ items }: { items: RoadmapItem[] }) {
  return (
    <section aria-labelledby="planned-title">
      <div className="screen-line-top screen-line-bottom flex items-baseline justify-between gap-4 p-4">
        <h2 id="planned-title" className="text-sm/none font-medium">
          Planned
        </h2>
        <p className="font-mono text-xs/none text-muted-foreground">
          ideas, not releases
        </p>
      </div>

      <div className="relative overflow-x-clip">
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-line max-sm:hidden"
          aria-hidden
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.name}
              className="screen-line-bottom flex flex-col gap-1 px-4 py-3"
            >
              <h3 className="font-mono text-sm text-muted-foreground">
                {item.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
