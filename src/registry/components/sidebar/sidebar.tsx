"use client"

import * as React from "react"
import { ChevronRightIcon, PanelLeftIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Below this width the sidebar becomes a drawer. */
const MOBILE_QUERY = "(max-width: 767px)"

type Tip = { label: string; top: number; left: number }

type SidebarContextValue = {
  /** Expanded on wide screens. */
  open: boolean
  setOpen: (open: boolean) => void
  /** The drawer on narrow screens. */
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  /** Opens or closes whichever applies to the screen. */
  toggle: () => void
  /** True when only the icons show. */
  collapsed: boolean
  sidebarId: string
  showTip: (label: string, element: HTMLElement) => void
  hideTip: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

export function useSidebar() {
  const context = React.useContext(SidebarContext)

  if (!context) {
    throw new Error("useSidebar must be used inside a SidebarProvider.")
  }

  return context
}

export type SidebarProviderOptions = {
  /** Controls whether the sidebar is expanded on wide screens. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Key that toggles the sidebar with Cmd or Ctrl. False turns it off. */
  shortcut?: string | false
}

/**
 * Holds the state and lays out the sidebar next to `SidebarInset`. Give it a
 * height, such as `h-svh` for a whole page.
 */
export function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  shortcut = "b",
  className,
  style,
  children,
  ...props
}: SidebarProviderOptions & React.ComponentProps<"div">) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const [openMobile, setOpenMobile] = React.useState(false)
  const [tip, setTip] = React.useState<Tip | null>(null)
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const sidebarId = React.useId()

  const open = openProp ?? ownOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      setOwnOpen(next)
      onOpenChange?.(next)
      setTip(null)
    },
    [onOpenChange]
  )

  const toggle = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((current) => !current)
    } else {
      setOpen(!open)
    }
  }, [isMobile, open, setOpen])

  React.useEffect(() => {
    if (!shortcut) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isShortcut(event, shortcut)) {
        event.preventDefault()
        toggle()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [shortcut, toggle])

  const collapsed = !isMobile && !open

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggle,
      collapsed,
      sidebarId,
      showTip: (label, element) => {
        const rect = element.getBoundingClientRect()
        setTip({ label, top: rect.top + rect.height / 2, left: rect.right + 8 })
      },
      hideTip: () => setTip(null),
    }),
    [open, setOpen, openMobile, isMobile, toggle, collapsed, sidebarId]
  )

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-provider"
        className={cn("relative flex w-full overflow-hidden", className)}
        style={
          {
            "--sidebar-width": "16rem",
            "--sidebar-width-icon": "3rem",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {children}
      </div>

      {tip && collapsed && (
        // Fixed, so the scrolling list of items cannot clip it.
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background shadow-sm"
          style={{ top: tip.top, left: tip.left }}
        >
          {tip.label}
        </div>
      )}
    </SidebarContext.Provider>
  )
}

export type SidebarOptions = {
  /** Names the navigation for assistive technology. */
  label?: string
}

export function Sidebar({
  label = "Sidebar",
  className,
  children,
  onKeyDown,
  ...props
}: SidebarOptions & React.ComponentProps<"nav">) {
  const { isMobile, openMobile, setOpenMobile, collapsed, sidebarId } =
    useSidebar()
  const ref = React.useRef<HTMLElement>(null)
  const returnFocus = React.useRef<HTMLElement | null>(null)

  // Moves focus into the drawer when it opens and back to where it came from.
  React.useEffect(() => {
    if (!isMobile) {
      return
    }

    if (openMobile) {
      returnFocus.current = document.activeElement as HTMLElement | null
      focusableItems(ref.current)[0]?.focus()
    } else if (returnFocus.current) {
      returnFocus.current.focus()
      returnFocus.current = null
    }
  }, [isMobile, openMobile])

  const isHidden = isMobile && !openMobile

  return (
    <>
      {isMobile && openMobile && (
        <div
          aria-hidden
          className="absolute inset-0 z-40 bg-black/40 motion-safe:animate-in motion-safe:fade-in-0"
          onClick={() => setOpenMobile(false)}
        />
      )}
      <nav
        ref={ref}
        id={sidebarId}
        aria-label={label}
        data-slot="sidebar"
        data-state={collapsed ? "collapsed" : "expanded"}
        data-mobile={isMobile || undefined}
        inert={isHidden || undefined}
        className={cn(
          "group/sidebar flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sm text-sidebar-foreground",
          isMobile
            ? "absolute inset-y-0 left-0 z-50 w-(--sidebar-width) max-w-[85%] shadow-lg transition-transform duration-200 motion-reduce:transition-none"
            : "w-(--sidebar-width) transition-[width] duration-200 ease-out data-[state=collapsed]:w-(--sidebar-width-icon) motion-reduce:transition-none",
          isHidden && "-translate-x-full shadow-none",
          className
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return

          if (event.key === "Escape" && isMobile && openMobile) {
            setOpenMobile(false)
            return
          }

          const items = focusableItems(ref.current)
          const index = items.indexOf(document.activeElement as HTMLElement)
          const next = nextIndex(index, items.length, event.key)

          if (next !== null) {
            event.preventDefault()
            items[next]?.focus()
          }
        }}
        {...props}
      >
        {children}
      </nav>
    </>
  )
}

export function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex shrink-0 flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

/** The part that scrolls. */
export function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-2",
        className
      )}
      {...props}
    />
  )
}

export function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "flex shrink-0 flex-col gap-2 border-t border-sidebar-border p-2",
        className
      )}
      {...props}
    />
  )
}

export type SidebarGroupOptions = {
  /** Hidden while collapsed, but still read by assistive technology. */
  label?: string
}

export function SidebarGroup({
  label,
  className,
  children,
  ...props
}: SidebarGroupOptions & React.ComponentProps<"div">) {
  const labelId = React.useId()

  return (
    <div
      data-slot="sidebar-group"
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={cn("flex flex-col", className)}
      {...props}
    >
      {label && (
        <div
          id={labelId}
          className="flex h-8 items-center px-2 font-mono text-xs text-muted-foreground transition-opacity duration-200 group-data-[state=collapsed]/sidebar:opacity-0 motion-reduce:transition-none"
        >
          <span className="truncate">{label}</span>
        </div>
      )}
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">{children}</ul>
    </div>
  )
}

export type SidebarItemOptions = {
  icon?: React.ReactNode
  /** Marks the current page. */
  active?: boolean
  /** A count or a short word at the end, such as unread items. */
  badge?: React.ReactNode
  /** Shown beside the icon while collapsed. Defaults to text children. */
  tooltip?: string
  href?: string
  /** Your router's link in place of an `a`, such as `<Link href="/" />`. */
  render?: React.ReactElement<Record<string, unknown>>
  children: React.ReactNode
}

const SubmenuContext = React.createContext(false)

export function SidebarItem({
  icon,
  active = false,
  badge,
  tooltip,
  href,
  render,
  children,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: SidebarItemOptions & Omit<React.HTMLAttributes<HTMLElement>, "children">) {
  const { collapsed, isMobile, setOpenMobile, showTip, hideTip } = useSidebar()
  const isNested = React.useContext(SubmenuContext)
  const label = tooltip ?? (typeof children === "string" ? children : null)

  const show = (element: HTMLElement) => {
    if (collapsed && label) showTip(label, element)
  }

  const itemProps: Record<string, unknown> = {
    ...props,
    "data-sidebar-item": "",
    "data-active": active || undefined,
    "aria-current": active ? "page" : undefined,
    className: cn(
      "group/item relative flex w-full items-center gap-2 rounded-md text-left text-sidebar-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0",
      isNested ? "h-7 px-2" : "h-8 px-2",
      className
    ),
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      onPointerEnter?.(event)
      show(event.currentTarget)
    },
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
      onPointerLeave?.(event)
      hideTip()
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      onFocus?.(event)
      show(event.currentTarget)
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      onBlur?.(event)
      hideTip()
    },
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      props.onClick?.(event)
      // A choice made in the drawer is the end of the visit.
      if (isMobile && (href || render)) setOpenMobile(false)
    },
  }

  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate group-data-[state=collapsed]/sidebar:sr-only">
        {children}
      </span>
      {badge !== undefined && (
        <>
          <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums group-data-[state=collapsed]/sidebar:sr-only">
            {badge}
          </span>
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 hidden size-1.5 rounded-full bg-sidebar-primary group-data-[state=collapsed]/sidebar:block"
          />
        </>
      )}
    </>
  )

  let element: React.ReactNode
  if (render) {
    element = React.cloneElement(
      render,
      {
        ...itemProps,
        className: cn(
          itemProps.className as string,
          render.props.className as string | undefined
        ),
      },
      content
    )
  } else if (href) {
    element = (
      <a href={href} {...itemProps}>
        {content}
      </a>
    )
  } else {
    element = (
      <button type="button" {...itemProps}>
        {content}
      </button>
    )
  }

  return <li className="flex">{element}</li>
}

export type SidebarSubmenuOptions = {
  icon?: React.ReactNode
  label: string
  /** Controls whether the items are shown. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Highlights the submenu, for when one of its items is the current page. */
  active?: boolean
  /** `SidebarItem`s. */
  children: React.ReactNode
}

export function SidebarSubmenu({
  icon,
  label,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  active = false,
  children,
}: SidebarSubmenuOptions) {
  const { collapsed, setOpen, showTip, hideTip } = useSidebar()
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const listId = React.useId()
  const open = openProp ?? ownOpen

  const setSubmenuOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  return (
    <li className="flex flex-col">
      <button
        type="button"
        data-sidebar-item=""
        data-active={(active && (collapsed || !open)) || undefined}
        aria-expanded={open && !collapsed}
        aria-controls={listId}
        className="group/item flex h-8 w-full items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0"
        onClick={() => {
          // Collapsed, there is no room for the items: expand to show them.
          if (collapsed) {
            setOpen(true)
            setSubmenuOpen(true)
          } else {
            setSubmenuOpen(!open)
          }
        }}
        onPointerEnter={(event) =>
          collapsed && showTip(label, event.currentTarget)
        }
        onPointerLeave={hideTip}
        onFocus={(event) => collapsed && showTip(label, event.currentTarget)}
        onBlur={hideTip}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate group-data-[state=collapsed]/sidebar:sr-only">
          {label}
        </span>
        <ChevronRightIcon
          aria-hidden
          className={cn(
            "ml-auto text-muted-foreground transition-transform duration-200 group-data-[state=collapsed]/sidebar:hidden motion-reduce:transition-none",
            open && "rotate-90"
          )}
        />
      </button>

      <SubmenuContext.Provider value={true}>
        <ul
          id={listId}
          hidden={!open || collapsed}
          className="m-0 mt-0.5 ml-4 flex list-none flex-col gap-0.5 border-l border-sidebar-border p-0 pl-2"
        >
          {children}
        </ul>
      </SubmenuContext.Provider>
    </li>
  )
}

export function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { open, openMobile, isMobile, toggle, sidebarId } = useSidebar()

  return (
    <button
      type="button"
      data-slot="sidebar-trigger"
      aria-label="Toggle sidebar"
      aria-controls={sidebarId}
      aria-expanded={isMobile ? openMobile : open}
      aria-keyshortcuts="Meta+B Control+B"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-4",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggle()
      }}
      {...props}
    >
      <PanelLeftIcon aria-hidden />
    </button>
  )
}

/** Everything beside the sidebar. */
export function SidebarInset({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-inset"
      className={cn(
        "flex h-full min-w-0 flex-1 flex-col overflow-auto bg-background",
        className
      )}
      {...props}
    />
  )
}

/** Cmd or Ctrl and the key, without Shift or Alt. */
export function isShortcut(
  event: Pick<
    KeyboardEvent,
    "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey"
  >,
  key: string
) {
  return (
    (event.metaKey || event.ctrlKey) &&
    !event.shiftKey &&
    !event.altKey &&
    event.key.toLowerCase() === key.toLowerCase()
  )
}

/** Where arrow, Home and End keys move focus; null for any other key. */
export function nextIndex(current: number, count: number, key: string) {
  if (count === 0) {
    return null
  }

  switch (key) {
    case "ArrowDown":
      return current < 0 ? 0 : (current + 1) % count
    case "ArrowUp":
      return current < 0 ? count - 1 : (current - 1 + count) % count
    case "Home":
      return 0
    case "End":
      return count - 1
    default:
      return null
  }
}

/** Items that can take focus right now, in the order they appear. */
function focusableItems(root: HTMLElement | null) {
  if (!root) {
    return []
  }

  return Array.from(
    root.querySelectorAll<HTMLElement>("[data-sidebar-item]")
  ).filter((element) => element.offsetParent !== null)
}

function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
