"use client"

import * as React from "react"
import {
  createScreen,
  toCss,
  type Line,
  type ScreenOptions,
} from "@userspace-dev/ansi"

import { cn } from "@/lib/utils"

export type AnsiOutputOptions = {
  /** The output so far. Only what is added to it is parsed. */
  text?: string
  /** Lines from `useAnsiScreen`, instead of `text`. */
  lines?: readonly Line[]
  /** How many earlier lines are no longer there, with `lines`. */
  droppedLines?: number
  /** Names the output for assistive technology. */
  label?: string
  /** Wraps long lines instead of scrolling sideways. */
  wrap?: boolean
  /** Stays at the end as output arrives, unless the reader scrolled up. */
  follow?: boolean
  /** Size of the terminal that produced the output, and how much to keep. */
  screen?: ScreenOptions
}

export type AnsiOutputProps = AnsiOutputOptions &
  Omit<React.ComponentProps<"pre">, "children">

/** Terminal output with its colors, links and redrawn lines. */
export function AnsiOutput({
  text,
  lines,
  droppedLines = 0,
  label = "Output",
  wrap = false,
  follow = true,
  screen: options,
  className,
  ref,
  onScroll,
  ...props
}: AnsiOutputProps) {
  const parsed = useText(lines ? "" : (text ?? ""), options)
  const shown = lines ?? parsed.lines
  const dropped = lines ? droppedLines : parsed.droppedLines

  const { element, updateIsAtEnd } = useFollow(shown, follow)

  React.useImperativeHandle(ref, () => element.current as HTMLPreElement)

  return (
    <pre
      ref={element}
      data-slot="ansi-output"
      className={cn(
        "m-0 max-h-96 overflow-auto rounded-lg border bg-background p-4 font-mono text-xs/5 text-foreground",
        wrap && "wrap-anywhere whitespace-pre-wrap",
        className
      )}
      // Scrollable regions have to be reachable from the keyboard.
      tabIndex={0}
      role="region"
      aria-label={label}
      onScroll={(event) => {
        updateIsAtEnd()
        onScroll?.(event)
      }}
      {...props}
    >
      {dropped > 0 && (
        <div className="text-muted-foreground">
          … {dropped} earlier {dropped === 1 ? "line" : "lines"}
        </div>
      )}
      {shown.map((line) => (
        <OutputLine key={line.id} line={line} />
      ))}
    </pre>
  )
}

/** A line is replaced when it changes, so all others are skipped. */
const OutputLine = React.memo(function OutputLine({ line }: { line: Line }) {
  return (
    <div>
      {line.segments.length === 0 && "\n"}
      {line.segments.map(({ text, style, link }, index) =>
        link ? (
          <a
            key={index}
            className="underline underline-offset-2"
            style={toCss(style)}
            href={link}
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            {text}
          </a>
        ) : (
          <span key={index} style={toCss(style)}>
            {text}
          </span>
        )
      )}
    </div>
  )
})

type Snapshot = { lines: readonly Line[]; droppedLines: number }

const DEFAULT_MAX_LINES = 5000

function createStore(options: ScreenOptions | undefined, initial: string) {
  const screen = createScreen({ maxLines: DEFAULT_MAX_LINES, ...options })
  const listeners = new Set<() => void>()
  let current = initial

  screen.write(initial)

  const read = (): Snapshot => ({
    lines: screen.lines(),
    droppedLines: screen.droppedLines,
  })

  let snapshot = read()

  const changed = () => {
    snapshot = read()
    for (const listener of listeners) listener()
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: () => snapshot,
    write(chunk: string) {
      screen.write(chunk)
      changed()
    },
    reset() {
      current = ""
      screen.reset()
      changed()
    },
    setText(text: string) {
      if (text === current) return

      const { reset, chunk } = getChange(current, text)
      if (reset) screen.reset()
      current = text
      screen.write(chunk)
      changed()
    },
  }
}

/** What to write to get from one text to another. */
export function getChange(before: string, after: string) {
  return after.startsWith(before)
    ? { reset: false, chunk: after.slice(before.length) }
    : { reset: true, chunk: after }
}

function useStore(options: ScreenOptions | undefined, initial: string) {
  // Created once: a screen keeps its size and limits.
  const [store] = React.useState(() => createStore(options, initial))
  const snapshot = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  )

  return { store, snapshot }
}

function useText(text: string, options: ScreenOptions | undefined) {
  const { store, snapshot } = useStore(options, text)

  React.useEffect(() => store.setText(text), [store, text])

  return snapshot
}

/**
 * Follows output that arrives in chunks, for example from a socket, without
 * keeping the raw text around. Options are read once.
 */
export function useAnsiScreen(options?: ScreenOptions) {
  const { store, snapshot } = useStore(options, "")

  return { ...snapshot, write: store.write, reset: store.reset }
}

/** How close to the end still counts as being there. */
const NEAR = 8

function useFollow(lines: readonly Line[], enabled: boolean) {
  const element = React.useRef<HTMLPreElement>(null)
  const isAtEnd = React.useRef(true)

  React.useLayoutEffect(() => {
    if (element.current && enabled && isAtEnd.current) {
      element.current.scrollTop = element.current.scrollHeight
    }
  }, [lines, enabled])

  const updateIsAtEnd = () => {
    if (!element.current) return

    const { scrollTop, scrollHeight, clientHeight } = element.current
    isAtEnd.current = scrollHeight - clientHeight - scrollTop < NEAR
  }

  return { element, updateIsAtEnd }
}
