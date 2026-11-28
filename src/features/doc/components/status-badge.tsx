import { cn } from "@/lib/utils"
import type { Status } from "@/features/doc/lib/frontmatter"

const DOTS: Record<Status, string> = {
  planned: "bg-muted-foreground/40",
  experimental: "bg-amber-500",
  alpha: "bg-amber-500",
  beta: "bg-info",
  stable: "bg-success",
  deprecated: "bg-destructive",
}

export function StatusBadge({
  status,
  className,
}: {
  status: Status
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground",
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOTS[status])} aria-hidden />
      {status}
    </span>
  )
}
