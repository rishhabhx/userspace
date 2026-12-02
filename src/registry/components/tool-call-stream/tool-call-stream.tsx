"use client"

import * as React from "react"
import {
  CheckIcon,
  LoaderIcon,
  RotateCcwIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type ToolCallStreamStatus = "streaming" | "running" | "done" | "failed"

export type ToolCallStreamOptions = {
  name: string
  /** The arguments as written so far, which may stop mid-way. */
  args: string
  status: ToolCallStreamStatus
  result?: unknown
  error?: string
  /** Which try this is, from 1. */
  attempt?: number
  maxAttempts?: number
  /** Milliseconds the tool ran. */
  duration?: number
  defaultView?: "fields" | "raw"
  className?: string
}

const STATUS_TEXT: Record<ToolCallStreamStatus, string> = {
  streaming: "Writing arguments",
  running: "Running",
  done: "Done",
  failed: "Failed",
}

/**
 * A tool call as the model writes it: the arguments fill in field by field,
 * then the call runs and its result or error appears.
 */
export function ToolCallStream({
  name,
  args,
  status,
  result,
  error,
  attempt,
  maxAttempts,
  duration,
  defaultView = "fields",
  className,
}: ToolCallStreamOptions) {
  const [view, setView] = React.useState(defaultView)
  const parsed = parsePartialJson(args)
  const fields =
    parsed.value &&
    typeof parsed.value === "object" &&
    !Array.isArray(parsed.value)
      ? Object.entries(parsed.value as Record<string, unknown>)
      : []
  const streaming = status === "streaming"

  return (
    <section
      data-slot="tool-call-stream"
      data-status={status}
      aria-label={`Tool call ${name}`}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border bg-card text-sm text-card-foreground",
        className
      )}
    >
      <header className="flex items-center gap-2 border-b px-3 py-2">
        <WrenchIcon aria-hidden className="size-3.5 text-muted-foreground" />
        <span className="min-w-0 truncate font-mono text-xs font-medium">
          {name}
        </span>
        {attempt !== undefined && attempt > 1 && (
          <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/40 px-1 font-mono text-[0.625rem] text-amber-700 dark:text-amber-300">
            <RotateCcwIcon aria-hidden className="size-2.5" />
            try {attempt}
            {maxAttempts !== undefined && ` of ${maxAttempts}`}
          </span>
        )}
        <span
          aria-live="polite"
          className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <StatusIcon status={status} />
          {STATUS_TEXT[status]}
          {duration !== undefined &&
            (status === "done" || status === "failed") && (
              <span className="font-mono tabular-nums">
                {" "}
                · {formatMs(duration)}
              </span>
            )}
        </span>
      </header>

      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Arguments</span>
          <div role="group" aria-label="View" className="flex gap-0.5">
            {(["fields", "raw"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className="h-6 rounded-sm px-1.5 text-[0.6875rem] text-muted-foreground capitalize outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-muted aria-pressed:text-foreground"
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {view === "raw" ? (
          <pre className="m-0 max-h-56 overflow-auto rounded-md bg-muted/40 p-2.5 font-mono text-xs/relaxed whitespace-pre-wrap">
            {args}
            {streaming && <Caret />}
          </pre>
        ) : (
          <dl className="m-0 flex flex-col gap-1.5 rounded-md bg-muted/40 p-2.5">
            {fields.map(([key, value], index) => (
              <div
                key={key}
                className="grid grid-cols-[minmax(0,7rem)_1fr] gap-3 max-sm:grid-cols-1 max-sm:gap-0.5"
              >
                <dt className="truncate font-mono text-xs text-muted-foreground">
                  {key}
                </dt>
                <dd className="m-0 min-w-0 font-mono text-xs wrap-break-word">
                  {formatValue(value)}
                  {streaming && index === fields.length - 1 && <Caret />}
                </dd>
              </div>
            ))}
            {fields.length === 0 && (
              <span className="font-mono text-xs text-muted-foreground">
                {streaming ? <Caret /> : "No arguments"}
              </span>
            )}
          </dl>
        )}
      </div>

      {(status === "done" || status === "failed") && (
        <div className="flex flex-col gap-2 border-t p-3">
          <span className="text-xs text-muted-foreground">
            {status === "failed" ? "Error" : "Result"}
          </span>
          {status === "failed" ? (
            <p className="m-0 rounded-md border border-red-500/30 bg-red-500/10 p-2.5 font-mono text-xs text-red-700 dark:text-red-300">
              {error ?? "The tool failed."}
            </p>
          ) : (
            <pre className="m-0 max-h-56 overflow-auto rounded-md bg-muted/40 p-2.5 font-mono text-xs/relaxed whitespace-pre-wrap">
              {typeof result === "string"
                ? result
                : JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      )}
    </section>
  )
}

function Caret() {
  return (
    <span
      aria-hidden
      className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-foreground/70 motion-safe:animate-pulse"
    />
  )
}

function StatusIcon({ status }: { status: ToolCallStreamStatus }) {
  if (status === "done") {
    return <CheckIcon aria-hidden className="size-3.5 text-emerald-500" />
  }

  if (status === "failed") {
    return <XIcon aria-hidden className="size-3.5 text-red-500" />
  }

  return (
    <LoaderIcon aria-hidden className="size-3.5 motion-safe:animate-spin" />
  )
}

function formatValue(value: unknown) {
  if (typeof value === "string") {
    return value
  }

  return JSON.stringify(value)
}

export function formatMs(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}

export type PartialJson = {
  /** Everything readable so far; undefined before the first value starts. */
  value: unknown
  /** True once the text is a whole JSON value. */
  complete: boolean
}

/**
 * Reads JSON that may stop anywhere, such as arguments a model is still
 * writing. Strings that are cut off keep what they have; a key without its
 * value, or a number or word that is cut off, is left out until it is whole.
 */
export function parsePartialJson(text: string): PartialJson {
  let index = 0
  let truncated = false

  const skipSpace = () => {
    while (index < text.length && /\s/.test(text[index]!)) index += 1
  }

  const atEnd = () => {
    skipSpace()
    if (index >= text.length) {
      truncated = true
      return true
    }
    return false
  }

  const readString = (): string => {
    // Starts after the opening quote.
    let result = ""

    while (index < text.length) {
      const char = text[index]!

      if (char === '"') {
        index += 1
        return result
      }

      if (char === "\\") {
        const escape = text[index + 1]
        if (escape === undefined) break

        if (escape === "u") {
          const hex = text.slice(index + 2, index + 6)
          if (hex.length < 4) break
          result += String.fromCharCode(parseInt(hex, 16))
          index += 6
          continue
        }

        const map: Record<string, string> = {
          n: "\n",
          t: "\t",
          r: "\r",
          b: "\b",
          f: "\f",
        }
        result += map[escape] ?? escape
        index += 2
        continue
      }

      result += char
      index += 1
    }

    index = text.length
    truncated = true
    return result
  }

  const readValue = (): unknown => {
    if (atEnd()) return undefined
    const char = text[index]!

    if (char === "{") {
      index += 1
      const object: Record<string, unknown> = {}

      while (!atEnd()) {
        if (text[index] === "}") {
          index += 1
          return object
        }
        if (text[index] === ",") {
          index += 1
          continue
        }
        if (text[index] !== '"') {
          throw new SyntaxError(`Unexpected ${text[index]} at ${index}`)
        }

        index += 1
        const key = readString()
        if (truncated || atEnd()) return object
        if (text[index] !== ":") {
          throw new SyntaxError(`Expected : at ${index}`)
        }
        index += 1

        const value = readValue()
        if (value !== undefined) object[key] = value
        if (truncated) return object
      }

      return object
    }

    if (char === "[") {
      index += 1
      const array: unknown[] = []

      while (!atEnd()) {
        if (text[index] === "]") {
          index += 1
          return array
        }
        if (text[index] === ",") {
          index += 1
          continue
        }

        const value = readValue()
        if (value !== undefined) array.push(value)
        if (truncated) return array
      }

      return array
    }

    if (char === '"') {
      index += 1
      return readString()
    }

    const match = /^(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(
      text.slice(index)
    )

    // A word is whole once spelled out; a number may still grow at the end.
    if (
      match &&
      (index + match[0].length < text.length ||
        /^(?:true|false|null)$/.test(match[0]))
    ) {
      index += match[0].length
      return JSON.parse(match[0])
    }

    // At the very end a number or word may still be growing.
    if (/^[-\d.eE+a-z]*$/.test(text.slice(index))) {
      index = text.length
      truncated = true
      return undefined
    }

    throw new SyntaxError(`Unexpected ${char} at ${index}`)
  }

  try {
    const value = readValue()
    skipSpace()
    return { value, complete: !truncated && index >= text.length }
  } catch {
    return { value: undefined, complete: false }
  }
}
