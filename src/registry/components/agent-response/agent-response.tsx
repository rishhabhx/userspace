"use client"

import * as React from "react"
import {
  ChevronRightIcon,
  CircleAlertIcon,
  CircleIcon,
  FileSearchIcon,
  GlobeIcon,
  LightbulbIcon,
  LoaderCircleIcon,
  SearchIcon,
  WrenchIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type StepStatus = "pending" | "running" | "done" | "error"

type Openable = {
  /** Controls whether the details are shown. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

type StepBase = Openable & {
  status?: StepStatus
  /** Milliseconds the step took. */
  duration?: number
  /** Replaces the icon of the step. */
  icon?: React.ReactNode
}

type ListItemProps = Omit<React.ComponentProps<"li">, "title" | "children">

/** Props of a step, and those of `li` that it does not use itself. */
type StepProps<Options> = Options & Omit<ListItemProps, keyof Options>

export function AgentResponse({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="agent-response"
      className={cn("flex flex-col gap-4 text-sm", className)}
      {...props}
    />
  )
}

/** What the agent was asked. */
export function AgentQuery({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="agent-query"
      className={cn(
        "ml-auto w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2 text-foreground",
        className
      )}
      {...props}
    />
  )
}

export function AgentSteps({
  className,
  ...props
}: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="agent-steps"
      aria-label="Steps"
      className={cn("m-0 flex list-none flex-col p-0", className)}
      {...props}
    />
  )
}

export type AgentThinkingOptions = StepBase & {
  /** Plain text shows a one-line preview once the thinking is folded. */
  children?: React.ReactNode
}

/**
 * Open while the model thinks, folded to a single line when it is done. Once
 * the reader opens or closes it, their choice wins.
 */
export function AgentThinking({
  status = "done",
  duration,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: StepProps<AgentThinkingOptions>) {
  const [isOpen, setOpen] = useOpen(
    open,
    defaultOpen,
    onOpenChange,
    status === "running"
  )
  const preview = typeof children === "string" ? children : null
  const isRunning = status === "running"

  return (
    <Step
      status={status}
      icon={icon ?? <LightbulbIcon />}
      title={
        isRunning ? (
          <span className="motion-safe:animate-pulse">Thinking</span>
        ) : (
          thinkingTitle(duration)
        )
      }
      open={isOpen}
      onOpenChange={setOpen}
      summary={
        !isOpen && preview ? (
          <p className="mt-0.5 line-clamp-1 text-muted-foreground">{preview}</p>
        ) : null
      }
      {...props}
    >
      <FollowBottom
        active={isRunning}
        className="max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap text-muted-foreground"
      >
        {children}
      </FollowBottom>
    </Step>
  )
}

export type SearchResult = {
  title: string
  href?: string
  /** A domain, a path, a line number or anything else that places it. */
  meta?: string
  snippet?: string
}

export type AgentSearchOptions = StepBase & {
  /** `web` and `files` come with a label and an icon; any other source works too. */
  source?: "web" | "files" | (string & {})
  query: string
  results?: SearchResult[]
  /** Replaces the label, e.g. "Searched the wiki". */
  label?: string
}

export function AgentSearch({
  source = "web",
  query,
  results = [],
  label,
  status = "done",
  duration,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: StepProps<AgentSearchOptions>) {
  const [isOpen, setOpen] = useOpen(open, defaultOpen, onOpenChange, false)
  const isRunning = status === "running" || status === "pending"
  // Paths and lines of code read better in a monospaced font.
  const isCode = source === "files"

  return (
    <Step
      status={status}
      icon={icon ?? SOURCE_ICONS[source] ?? <SearchIcon />}
      title={
        <>
          {label ?? searchLabel(source, isRunning)}{" "}
          <span className="text-muted-foreground">for</span> “{query}”
        </>
      }
      meta={joinMeta(
        !isRunning && pluralize(results.length, "result"),
        duration !== undefined && !isRunning && formatDuration(duration)
      )}
      open={isOpen}
      onOpenChange={results.length > 0 ? setOpen : undefined}
      {...props}
    >
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {results.map((result, index) => (
          <li key={index} className="min-w-0">
            <div className="flex items-baseline gap-2">
              {result.href ? (
                <a
                  className="truncate font-medium text-foreground underline-offset-4 hover:underline"
                  href={result.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {result.title}
                </a>
              ) : (
                <span
                  className={cn(
                    "truncate font-medium",
                    isCode && "font-mono text-xs"
                  )}
                >
                  {result.title}
                </span>
              )}
              {result.meta && (
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {result.meta}
                </span>
              )}
            </div>
            {result.snippet && (
              <p
                className={cn(
                  "mt-0.5 line-clamp-2 text-muted-foreground",
                  isCode &&
                    "font-mono font-features-['liga'_0,'calt'_0] text-xs"
                )}
              >
                {result.snippet}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Step>
  )
}

export type AgentToolCallOptions = StepBase & {
  /** Name of the tool, as the model called it. */
  name: string
  /** Objects are shown as JSON. */
  input?: unknown
  /** Objects are shown as JSON. */
  output?: unknown
}

export function AgentToolCall({
  name,
  input,
  output,
  status = "done",
  duration,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: StepProps<AgentToolCallOptions>) {
  const [isOpen, setOpen] = useOpen(open, defaultOpen, onOpenChange, false)
  const hasDetails = input !== undefined || output !== undefined

  return (
    <Step
      status={status}
      icon={icon ?? <WrenchIcon />}
      title={
        <>
          {toolLabel(status)}{" "}
          <code className="font-mono text-[0.9em]">{name}</code>
        </>
      }
      meta={
        duration !== undefined && status !== "running"
          ? formatDuration(duration)
          : undefined
      }
      open={isOpen}
      onOpenChange={hasDetails ? setOpen : undefined}
      {...props}
    >
      <div className="flex flex-col gap-2">
        {input !== undefined && <Payload label="Input" value={input} />}
        {output !== undefined && <Payload label="Output" value={output} />}
      </div>
    </Step>
  )
}

export type AgentStepOptions = StepBase & {
  title: React.ReactNode
  /** Shown at the end of the title, e.g. a count or a duration. */
  meta?: React.ReactNode
  /** Details, behind a toggle. */
  children?: React.ReactNode
}

/** Any other step, such as a handoff or a file that was written. */
export function AgentStep({
  title,
  meta,
  status = "done",
  duration,
  icon,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: StepProps<AgentStepOptions>) {
  const [isOpen, setOpen] = useOpen(open, defaultOpen, onOpenChange, false)

  return (
    <Step
      status={status}
      icon={icon ?? <CircleIcon />}
      title={title}
      meta={joinMeta(
        meta,
        duration !== undefined && status !== "running"
          ? formatDuration(duration)
          : undefined
      )}
      open={isOpen}
      onOpenChange={children ? setOpen : undefined}
      {...props}
    >
      {children}
    </Step>
  )
}

/** The answer itself. */
export function AgentAnswer({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="agent-answer"
      className={cn("leading-relaxed text-foreground", className)}
      {...props}
    />
  )
}

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  web: <GlobeIcon />,
  files: <FileSearchIcon />,
}

function Step({
  status,
  icon,
  title,
  meta,
  summary,
  open,
  onOpenChange,
  children,
  className,
  ...props
}: ListItemProps & {
  status: StepStatus
  icon: React.ReactNode
  title: React.ReactNode
  meta?: React.ReactNode
  summary?: React.ReactNode
  open: boolean
  /** Without it, the step has no details to show. */
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}) {
  const bodyId = React.useId()
  const canOpen = Boolean(onOpenChange)

  const heading = (
    <>
      <span className="min-w-0 text-left">{title}</span>
      {meta && (
        <span className="shrink-0 font-mono text-xs text-muted-foreground">
          {meta}
        </span>
      )}
      {status === "error" && <span className="sr-only">, failed</span>}
    </>
  )

  return (
    <li
      data-slot="agent-step"
      data-status={status}
      className={cn("group/step relative flex gap-3 pb-4 last:pb-0", className)}
      {...props}
    >
      <span
        aria-hidden
        className="absolute top-7 bottom-1 left-3 w-px bg-border group-last/step:hidden"
      />
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground group-data-[status=error]/step:border-destructive/40 group-data-[status=error]/step:text-destructive group-data-[status=pending]/step:border-dashed [&_svg]:size-3.5"
      >
        {status === "running" ? (
          <LoaderCircleIcon className="motion-safe:animate-spin" />
        ) : status === "error" ? (
          <CircleAlertIcon />
        ) : (
          icon
        )}
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        {canOpen ? (
          <button
            type="button"
            className="group/toggle -mx-1 flex max-w-full items-baseline gap-2 rounded-md px-1 text-foreground outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => onOpenChange?.(!open)}
          >
            {heading}
            <ChevronRightIcon
              aria-hidden
              className="size-3.5 shrink-0 self-center text-muted-foreground transition-transform group-aria-expanded/toggle:rotate-90 motion-reduce:transition-none"
            />
          </button>
        ) : (
          <div className="flex items-baseline gap-2">{heading}</div>
        )}

        {summary}

        {canOpen && (
          <div id={bodyId} hidden={!open} className="mt-2">
            {children}
          </div>
        )}
      </div>
    </li>
  )
}

function Payload({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <div className="mb-1 text-xs text-muted-foreground">{label}</div>
      <pre
        className="m-0 max-h-56 overflow-auto rounded-md border bg-muted/40 p-2 font-mono text-xs/5"
        // Scrollable regions have to be reachable from the keyboard.
        tabIndex={0}
      >
        {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  )
}

/** Keeps the newest text in view while it streams, like a terminal. */
function FollowBottom({
  active,
  children,
  className,
}: {
  active: boolean
  children: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (active && ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  })

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** Controlled when `open` is set; otherwise follows `fallback` until toggled. */
function useOpen(
  open: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
  fallback: boolean
) {
  const [chosen, setChosen] = React.useState<boolean | undefined>(defaultOpen)

  const setOpen = React.useCallback(
    (next: boolean) => {
      setChosen(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )

  return [open ?? chosen ?? fallback, setOpen] as const
}

/** `850ms`, `4.2s`, `1m 5s`. */
export function formatDuration(ms: number) {
  if (ms < 1000) {
    return `${Math.round(ms)}ms`
  }

  if (ms < 10_000) {
    return `${(Math.round(ms / 100) / 10).toString()}s`
  }

  const seconds = Math.round(ms / 1000)

  if (seconds < 60) {
    return `${seconds}s`
  }

  const rest = seconds % 60
  return rest ? `${Math.floor(seconds / 60)}m ${rest}s` : `${seconds / 60}m`
}

export function thinkingTitle(duration?: number) {
  if (duration === undefined) {
    return "Thought"
  }

  return duration < 1000
    ? "Thought for a moment"
    : `Thought for ${formatDuration(duration)}`
}

export function searchLabel(source: string, running: boolean) {
  const verb = running ? "Searching" : "Searched"

  if (source === "web") {
    return `${verb} the web`
  }

  return `${verb} ${source}`
}

function toolLabel(status: StepStatus) {
  switch (status) {
    case "pending":
      return "Will run"
    case "running":
      return "Running"
    case "error":
      return "Failed"
    default:
      return "Ran"
  }
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}

function joinMeta(...parts: React.ReactNode[]) {
  const shown = parts.filter((part) => part !== false && part != null)

  if (shown.length === 0) {
    return undefined
  }

  return shown.map((part, index) => (
    <React.Fragment key={index}>
      {index > 0 && " · "}
      {part}
    </React.Fragment>
  ))
}
