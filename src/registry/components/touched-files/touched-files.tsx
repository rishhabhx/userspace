"use client"

import * as React from "react"
import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  FolderOpenIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type FileAction = "read" | "edited" | "created" | "deleted"

export type FileTouch = {
  path: string
  action: FileAction
  /** How many times it happened. Defaults to 1. */
  count?: number
}

export type TouchedFilesOptions = {
  /** One entry per action; entries for the same path are merged. */
  files: FileTouch[]
  /** Names the tree for assistive technology. */
  label?: string
  defaultFilter?: FileAction | "all"
}

export type TouchedFilesProps = TouchedFilesOptions &
  Omit<React.ComponentProps<"div">, "children">

export type FileTreeNode = {
  /** Folders with a single folder inside are joined, as in `src/http`. */
  name: string
  path: string
  /** Times each action happened, for files. */
  actions?: Partial<Record<FileAction, number>>
  /** Files and folders inside, for folders. */
  children?: FileTreeNode[]
}

const ACTIONS: FileAction[] = ["read", "edited", "created", "deleted"]

const ACTION_COLORS: Record<FileAction, string> = {
  read: "text-muted-foreground",
  edited: "text-amber-700 dark:text-amber-400",
  created: "text-emerald-700 dark:text-emerald-400",
  deleted: "text-red-700 dark:text-red-400",
}

export function TouchedFiles({
  files,
  label = "Touched files",
  defaultFilter = "all",
  className,
  ...props
}: TouchedFilesProps) {
  const [filter, setFilter] = React.useState(defaultFilter)
  const [collapsed, setCollapsed] = React.useState<ReadonlySet<string>>(
    () => new Set()
  )

  const tree = React.useMemo(() => buildFileTree(files), [files])
  const counts = countFiles(tree)
  const shown = filter === "all" ? tree : filterTree(tree, filter)

  const toggle = (path: string) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (!next.delete(path)) next.add(path)
      return next
    })

  return (
    <div
      data-slot="touched-files"
      role="group"
      aria-label={label}
      className={cn(
        "overflow-hidden rounded-lg border bg-background text-sm",
        className
      )}
      {...props}
    >
      <div
        className="flex flex-wrap gap-1 border-b px-2 py-1.5"
        role="group"
        aria-label="Show"
      >
        <FilterButton
          pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          All <span className="text-muted-foreground">{counts.all}</span>
        </FilterButton>
        {ACTIONS.filter((action) => counts[action] > 0).map((action) => (
          <FilterButton
            key={action}
            pressed={filter === action}
            onClick={() => setFilter(action)}
          >
            {capitalize(action)}{" "}
            <span className="text-muted-foreground">{counts[action]}</span>
          </FilterButton>
        ))}
      </div>

      <ul className="m-0 list-none p-1.5">
        {shown.map((node) => (
          <TreeItem
            key={node.path}
            node={node}
            collapsed={collapsed}
            onToggle={toggle}
          />
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="m-0 px-3 pb-3 text-muted-foreground">No files.</p>
      )}
    </div>
  )
}

function TreeItem({
  node,
  collapsed,
  onToggle,
}: {
  node: FileTreeNode
  collapsed: ReadonlySet<string>
  onToggle: (path: string) => void
}) {
  if (!node.children) {
    const actions = ACTIONS.filter((action) => node.actions?.[action])

    return (
      <li className="flex h-7 items-center gap-2 rounded-md px-1.5 hover:bg-accent/50">
        <FileIcon
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground"
        />
        <span
          className={cn(
            "min-w-0 flex-1 truncate font-mono text-xs",
            node.actions?.deleted && "text-muted-foreground line-through",
            node.actions?.created && ACTION_COLORS.created
          )}
          title={node.path}
        >
          {node.name}
        </span>
        <span className="flex shrink-0 gap-2 font-mono text-xs">
          {actions.map((action) => (
            <span key={action} className={ACTION_COLORS[action]}>
              {action}
              {(node.actions?.[action] ?? 0) > 1 &&
                ` ×${node.actions?.[action]}`}
            </span>
          ))}
        </span>
      </li>
    )
  }

  const isOpen = !collapsed.has(node.path)
  const Icon = isOpen ? FolderOpenIcon : FolderIcon

  return (
    <li>
      <button
        type="button"
        className="flex h-7 w-full items-center gap-2 rounded-md px-1.5 text-left outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-expanded={isOpen}
        onClick={() => onToggle(node.path)}
      >
        <Icon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate font-mono text-xs">
          {node.name}
        </span>
        <ChevronRightIcon
          aria-hidden
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
            isOpen && "rotate-90"
          )}
        />
      </button>
      {isOpen && (
        <ul className="m-0 ml-3 list-none border-l pl-1.5">
          {node.children.map((child) => (
            <TreeItem
              key={child.path}
              node={child}
              collapsed={collapsed}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function FilterButton(
  props: React.ComponentProps<"button"> & { pressed: boolean }
) {
  const { pressed, ...rest } = props

  return (
    <button
      type="button"
      aria-pressed={pressed}
      className="rounded-md px-2 py-1 text-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
      {...rest}
    />
  )
}

/**
 * Folders first, then files, each in alphabetical order. Entries for the same
 * path are merged, and a folder that only holds another folder is joined to it.
 */
export function buildFileTree(files: FileTouch[]): FileTreeNode[] {
  const root: FileTreeNode = { name: "", path: "", children: [] }

  for (const { path, action, count = 1 } of files) {
    const parts = path.split("/").filter((part) => part && part !== ".")
    let node = root

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1
      const childPath = parts.slice(0, index + 1).join("/")
      let child = node.children?.find(
        (each) => each.name === part && Boolean(each.children) !== isFile
      )

      if (!child) {
        child = isFile
          ? { name: part, path: childPath, actions: {} }
          : { name: part, path: childPath, children: [] }
        node.children?.push(child)
      }

      if (isFile && child.actions) {
        child.actions[action] = (child.actions[action] ?? 0) + count
      }

      node = child
    })
  }

  return tidy(root.children ?? [])
}

function tidy(nodes: FileTreeNode[]): FileTreeNode[] {
  return nodes
    .map((node) => {
      if (!node.children) {
        return node
      }

      let folder = node
      while (folder.children?.length === 1 && folder.children[0].children) {
        const [only] = folder.children
        folder = { ...only, name: `${folder.name}/${only.name}` }
      }

      return { ...folder, children: tidy(folder.children ?? []) }
    })
    .toSorted(
      (a, b) =>
        Number(!a.children) - Number(!b.children) ||
        a.name.localeCompare(b.name)
    )
}

/** Only the files with `action`, and the folders that lead to them. */
export function filterTree(
  nodes: FileTreeNode[],
  action: FileAction
): FileTreeNode[] {
  return nodes.flatMap((node) => {
    if (!node.children) {
      return node.actions?.[action] ? [node] : []
    }

    const children = filterTree(node.children, action)
    return children.length > 0 ? [{ ...node, children }] : []
  })
}

/** Number of files in the tree, in total and by action. */
export function countFiles(nodes: FileTreeNode[]) {
  const counts: Record<FileAction | "all", number> = {
    all: 0,
    read: 0,
    edited: 0,
    created: 0,
    deleted: 0,
  }

  const visit = (node: FileTreeNode) => {
    if (node.children) {
      node.children.forEach(visit)
      return
    }

    counts.all += 1
    for (const action of ACTIONS) {
      if (node.actions?.[action]) counts[action] += 1
    }
  }

  nodes.forEach(visit)
  return counts
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
