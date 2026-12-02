"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { DiffFile, DiffHunk, DiffLine } from "@/registry/lib/parse-patch"
import { parsePatch } from "@/registry/lib/parse-patch"

export type HunkDecision = "accepted" | "rejected"

/** Decisions by hunk id, `file:hunk`. Hunks without one are undecided. */
export type Decisions = Record<string, HunkDecision>

export type PatchReviewOptions = {
  /** A unified diff, such as the output of `git diff`. */
  patch: string
  /** Controls the decisions. */
  decisions?: Decisions
  defaultDecisions?: Decisions
  onDecisionsChange?: (decisions: Decisions) => void
  /** Names the review for assistive technology. */
  label?: string
}

export type PatchReviewProps = PatchReviewOptions &
  Omit<React.ComponentProps<"div">, "children">

export function PatchReview({
  patch,
  decisions: decisionsProp,
  defaultDecisions = {},
  onDecisionsChange,
  label = "Proposed changes",
  className,
  ...props
}: PatchReviewProps) {
  const files = React.useMemo(() => parsePatch(patch), [patch])
  const [ownDecisions, setOwnDecisions] = React.useState(defaultDecisions)
  const decisions = decisionsProp ?? ownDecisions

  const update = (next: Decisions) => {
    setOwnDecisions(next)
    onDecisionsChange?.(next)
  }

  const decide = (id: string, decision: HunkDecision) => {
    const next = { ...decisions }
    if (next[id] === decision) {
      delete next[id]
    } else {
      next[id] = decision
    }
    update(next)
  }

  const decideAll = (decision: HunkDecision) =>
    update(
      Object.fromEntries(
        files.flatMap((file) => file.hunks.map((hunk) => [hunk.id, decision]))
      )
    )

  const summary = summarize(files, decisions)

  return (
    <div
      data-slot="patch-review"
      role="group"
      aria-label={label}
      className={cn(
        "overflow-hidden rounded-lg border bg-background text-sm",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-3 py-2">
        <p
          className="m-0 flex-1 font-mono text-xs text-muted-foreground"
          aria-live="polite"
        >
          {pluralize(files.length, "file")} ·{" "}
          <Count kind="add" value={summary.additions} /> ·{" "}
          <Count kind="delete" value={summary.deletions} /> · {summary.accepted}{" "}
          of {summary.hunks} accepted
          {summary.rejected > 0 && `, ${summary.rejected} rejected`}
        </p>
        <div className="flex gap-1">
          <ToolbarButton onClick={() => decideAll("accepted")}>
            Accept all
          </ToolbarButton>
          <ToolbarButton onClick={() => decideAll("rejected")}>
            Reject all
          </ToolbarButton>
        </div>
      </div>

      {files.map((file, index) => (
        <FileDiff
          key={index}
          file={file}
          decisions={decisions}
          onDecide={decide}
        />
      ))}
    </div>
  )
}

function FileDiff({
  file,
  decisions,
  onDecide,
}: {
  file: DiffFile
  decisions: Decisions
  onDecide: (id: string, decision: HunkDecision) => void
}) {
  const path =
    file.status === "renamed"
      ? `${file.oldPath} → ${file.newPath}`
      : (file.newPath ?? file.oldPath ?? "")

  return (
    <section aria-label={path} className="border-b last:border-b-0">
      <header className="flex items-center gap-2 bg-muted/40 px-3 py-2">
        <span className="min-w-0 flex-1 truncate font-mono text-xs">
          {path}
        </span>
        {file.status !== "modified" && (
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {file.status}
          </span>
        )}
        <span className="shrink-0 font-mono text-xs">
          <Count kind="add" value={file.additions} />{" "}
          <Count kind="delete" value={file.deletions} />
        </span>
      </header>

      {file.binary && (
        <p className="m-0 px-3 py-2 text-muted-foreground">
          Binary file, not shown.
        </p>
      )}

      {file.hunks.map((hunk, index) => (
        <Hunk
          key={hunk.id}
          hunk={hunk}
          name={`change ${index + 1} in ${path}`}
          decision={decisions[hunk.id]}
          onDecide={(decision) => onDecide(hunk.id, decision)}
        />
      ))}
    </section>
  )
}

function Hunk({
  hunk,
  name,
  decision,
  onDecide,
}: {
  hunk: DiffHunk
  /** Tells the buttons of one hunk from the next. */
  name: string
  decision?: HunkDecision
  onDecide: (decision: HunkDecision) => void
}) {
  return (
    <div
      data-decision={decision}
      className="group/hunk border-t first:border-t-0"
    >
      <div className="flex items-center gap-2 py-1 pr-1.5 pl-3">
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
          {hunk.header}
          {hunk.section && ` ${hunk.section}`}
        </code>
        <DecisionButton
          pressed={decision === "accepted"}
          onClick={() => onDecide("accepted")}
          label={`Accept ${name}`}
        >
          <CheckIcon aria-hidden />
          Accept
        </DecisionButton>
        <DecisionButton
          pressed={decision === "rejected"}
          onClick={() => onDecide("rejected")}
          label={`Reject ${name}`}
        >
          <XIcon aria-hidden />
          Reject
        </DecisionButton>
      </div>

      <div className="font-mono font-features-['liga'_0,'calt'_0] text-xs/5 transition-opacity group-data-[decision=rejected]/hunk:opacity-45 motion-reduce:transition-none">
        {hunk.lines.map((line, index) => (
          <Line key={index} line={line} />
        ))}
      </div>
    </div>
  )
}

function Line({ line }: { line: DiffLine }) {
  return (
    <div
      data-kind={line.kind}
      className="grid grid-cols-[2.5rem_2.5rem_1.25rem_minmax(0,1fr)] data-[kind=add]:bg-emerald-500/10 data-[kind=delete]:bg-red-500/10"
    >
      <span
        aria-hidden
        className="pr-2 text-right text-muted-foreground/70 select-none"
      >
        {line.oldLine}
      </span>
      <span
        aria-hidden
        className="pr-2 text-right text-muted-foreground/70 select-none"
      >
        {line.newLine}
      </span>
      <span
        aria-hidden
        className={cn(
          "text-center select-none",
          line.kind === "add" && "text-emerald-700 dark:text-emerald-400",
          line.kind === "delete" && "text-red-700 dark:text-red-400"
        )}
      >
        {line.kind === "add" ? "+" : line.kind === "delete" ? "-" : " "}
      </span>
      <span className="pr-3 wrap-anywhere whitespace-pre-wrap">
        {line.kind !== "context" && (
          <span className="sr-only">
            {line.kind === "add" ? "Added: " : "Removed: "}
          </span>
        )}
        {line.text || " "}
      </span>
    </div>
  )
}

function DecisionButton({
  pressed,
  label,
  onClick,
  children,
}: {
  pressed: boolean
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      onClick={onClick}
      className="flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-foreground aria-pressed:text-background [&_svg]:size-3"
    >
      {children}
    </button>
  )
}

function ToolbarButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="h-7 rounded-md border px-2 text-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      {...props}
    />
  )
}

function Count({ kind, value }: { kind: "add" | "delete"; value: number }) {
  return (
    <span
      className={
        kind === "add"
          ? "text-emerald-700 dark:text-emerald-400"
          : "text-red-700 dark:text-red-400"
      }
    >
      <span aria-hidden>{kind === "add" ? "+" : "−"}</span>
      {value}
      <span className="sr-only">{kind === "add" ? " added" : " removed"}</span>
    </span>
  )
}

/** Totals for the toolbar. */
export function summarize(files: DiffFile[], decisions: Decisions) {
  const hunks = files.flatMap((file) => file.hunks)

  return {
    hunks: hunks.length,
    accepted: hunks.filter((hunk) => decisions[hunk.id] === "accepted").length,
    rejected: hunks.filter((hunk) => decisions[hunk.id] === "rejected").length,
    additions: files.reduce((sum, file) => sum + file.additions, 0),
    deletions: files.reduce((sum, file) => sum + file.deletions, 0),
  }
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}
