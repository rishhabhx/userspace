"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type TerminalLine = {
  kind: "command" | "output" | "error"
  /** May span several lines. */
  text: string
}

export type TerminalOptions = {
  lines: TerminalLine[]
  /** Shown in the title bar, and names the session for assistive technology. */
  title?: string
  /** Printed before every command. */
  prompt?: string
  /** Types the commands out once on mount, unless motion is reduced. */
  replay?: boolean
  /** Milliseconds per typed character while replaying. */
  typingDelay?: number
}

export type TerminalProps = TerminalOptions &
  Omit<React.ComponentProps<"figure">, "children" | "title">

/** How far a replay has got: `char` characters into line `line`. */
export type TerminalFrame = { line: number; char: number }

export function Terminal({
  lines,
  title = "Terminal",
  prompt = "$",
  replay = false,
  typingDelay = 35,
  className,
  ...props
}: TerminalProps) {
  const frame = useReplay(lines, replay, typingDelay)

  return (
    <figure
      data-slot="terminal"
      className={cn(
        "m-0 overflow-hidden rounded-lg border bg-background font-mono text-sm text-foreground",
        className
      )}
      {...props}
    >
      <figcaption className="flex h-9 items-center justify-between gap-4 border-b pr-1.5 pl-4 text-xs text-muted-foreground">
        <span className="truncate">{title}</span>
        <CopyCommands lines={lines} />
      </figcaption>

      <pre
        className="m-0 overflow-x-auto bg-transparent p-4 leading-6"
        // Scrollable regions have to be reachable from the keyboard.
        tabIndex={0}
        role="region"
        aria-label={title}
      >
        {lines.map((line, index) => (
          <Line
            key={index}
            line={line}
            prompt={prompt}
            visible={visibleCharacters(line, index, frame)}
          />
        ))}
      </pre>
    </figure>
  )
}

/**
 * The whole text is always rendered, and the part that has not been replayed
 * yet is only transparent: the layout never shifts, and assistive technology
 * reads a complete transcript.
 */
function Line({
  line,
  prompt,
  visible,
}: {
  line: TerminalLine
  prompt: string
  visible: number
}) {
  return (
    <div
      data-kind={line.kind}
      className="text-muted-foreground data-[kind=command]:text-foreground data-[kind=error]:text-destructive"
    >
      {line.kind === "command" && (
        <span
          className={cn(
            "mr-2 text-muted-foreground select-none",
            visible < 0 && "opacity-0"
          )}
          aria-hidden
        >
          {prompt}
        </span>
      )}
      {line.kind === "error" && <span className="sr-only">Error: </span>}
      {line.text.slice(0, Math.max(visible, 0))}
      <span className="opacity-0">{line.text.slice(Math.max(visible, 0))}</span>
    </div>
  )
}

function CopyCommands({ lines }: { lines: TerminalLine[] }) {
  const [copied, setCopied] = React.useState(false)
  const timeout = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timeout.current), [])

  const commands = getCommands(lines)

  if (!commands) {
    return null
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(commands)
    } catch {
      return
    }

    setCopied(true)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button
      type="button"
      className="shrink-0 rounded-md px-2 py-1 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      onClick={handleCopy}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only"> commands</span>
    </button>
  )
}

/** Only the commands, one per line, ready to paste into a shell. */
export function getCommands(lines: TerminalLine[]) {
  return lines
    .filter((line) => line.kind === "command")
    .map((line) => line.text)
    .join("\n")
}

/** The next frame: commands advance by character, output appears at once. */
export function nextFrame(
  frame: TerminalFrame,
  lines: TerminalLine[]
): TerminalFrame {
  const line = lines[frame.line]

  if (line?.kind === "command" && frame.char < line.text.length) {
    return { ...frame, char: frame.char + 1 }
  }

  return { line: frame.line + 1, char: 0 }
}

/** -1 while a line has not started, otherwise the characters to show. */
export function visibleCharacters(
  line: TerminalLine,
  index: number,
  frame: TerminalFrame | null
) {
  if (!frame || index < frame.line) {
    return line.text.length
  }

  if (index > frame.line) {
    return -1
  }

  return line.kind === "command" ? frame.char : -1
}

/** Pause before a line starts, so output does not land on the last keystroke. */
const LINE_DELAY = 400

/** The current frame, or null when everything is visible. */
function useReplay(
  lines: TerminalLine[],
  enabled: boolean,
  typingDelay: number
) {
  const [frame, setFrame] = React.useState<TerminalFrame | null>(null)

  // Starts after mount: the server renders the complete session, so it is
  // readable without JavaScript.
  React.useEffect(() => {
    if (
      !enabled ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    const request = requestAnimationFrame(() => setFrame({ line: 0, char: 0 }))
    return () => cancelAnimationFrame(request)
  }, [enabled])

  const isDone = !frame || frame.line >= lines.length

  React.useEffect(() => {
    if (isDone) {
      return
    }

    const isTyping =
      frame.char > 0 && frame.char < lines[frame.line].text.length
    const timeout = setTimeout(
      () => setFrame(nextFrame(frame, lines)),
      isTyping ? typingDelay : LINE_DELAY
    )

    return () => clearTimeout(timeout)
  }, [frame, isDone, lines, typingDelay])

  return isDone ? null : frame
}
