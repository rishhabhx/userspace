"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/** Below this width the sidebar becomes a drawer. */
const MOBILE_QUERY = "(max-width: 767px)"

/** One curve for the width, the drawer and the submenus, so they move as one. */
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]"

/**
 * Text that fades as the sidebar folds. Coming back it waits a moment, so it
 * appears once there is room for it rather than squeezed.
 */
const FADE =
  "transition-opacity duration-200 group-data-[state=collapsed]/sidebar:opacity-0 group-data-[state=expanded]/sidebar:delay-100 motion-reduce:transition-none"

const ITEM =
  "group/item relative flex w-full items-center gap-2 overflow-hidden rounded-md px-2 text-left whitespace-nowrap text-sidebar-foreground/70 outline-none transition-colors duration-150 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0"

type TipOptions = {
  /** Shown beside the label, such as the keyboard shortcut. */
  shortcut?: string
  /** Shows while expanded too, for buttons that have no visible label. */
  always?: boolean
}

type Tip = TipOptions & { label: string; top: number; left: number }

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
  shortcut: string | false
  sidebarId: string
  showTip: (label: string, element: HTMLElement, options?: TipOptions) => void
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
  const tipTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const sidebarId = React.useId()

  const open = openProp ?? ownOpen

  const showTip = React.useCallback(
    (label: string, element: HTMLElement, options?: TipOptions) => {
      clearTimeout(tipTimer.current)
      const rect = element.getBoundingClientRect()
      setTip({
        ...options,
        label,
        top: rect.top + rect.height / 2,
        left: rect.right + 10,
      })
    },
    []
  )

  const hideTip = React.useCallback(() => {
    clearTimeout(tipTimer.current)
    // A moment's grace lets the tip glide to the next item instead of blinking.
    tipTimer.current = setTimeout(() => setTip(null), 80)
  }, [])

  React.useEffect(() => {
    const timer = tipTimer
    return () => clearTimeout(timer.current)
  }, [])

  const setOpen = React.useCallback(
    (next: boolean) => {
      setOwnOpen(next)
      onOpenChange?.(next)
      clearTimeout(tipTimer.current)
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
      shortcut,
      sidebarId,
      showTip,
      hideTip,
    }),
    [
      open,
      setOpen,
      openMobile,
      isMobile,
      toggle,
      collapsed,
      shortcut,
      sidebarId,
      showTip,
      hideTip,
    ]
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

      {tip && (collapsed || tip.always) && (
        // Fixed, so the scrolling list of items cannot clip it.
        <div
          aria-hidden
          data-slot="sidebar-tooltip"
          className="pointer-events-none fixed z-50 flex -translate-y-1/2 items-center gap-2 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background shadow-md transition-[top,opacity,scale] duration-150 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0"
          style={{ top: tip.top, left: tip.left }}
        >
          {tip.label}
          {tip.shortcut && (
            <kbd className="rounded bg-background/20 px-1 font-sans text-[0.6875rem]">
              {tip.shortcut}
            </kbd>
          )}
        </div>
      )}
    </SidebarContext.Provider>
  )
}

export type SidebarOptions = {
  /** Names the navigation for assistive technology. */
  label?: string
  /** Floating stands clear of the edges with rounded corners; docked fills the edge. */
  variant?: "floating" | "docked"
}

export function Sidebar({
  label = "Sidebar",
  variant = "floating",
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
  const floating = variant === "floating"

  return (
    <>
      {isMobile && (
        <div
          aria-hidden
          data-slot="sidebar-overlay"
          className={cn(
            "absolute inset-0 z-40 bg-black/40 transition-opacity duration-300 motion-reduce:transition-none",
            openMobile ? "opacity-100" : "pointer-events-none opacity-0"
          )}
          onClick={() => setOpenMobile(false)}
        />
      )}
      <nav
        {...props}
        ref={ref}
        id={sidebarId}
        aria-label={label}
        data-slot="sidebar"
        data-state={collapsed ? "collapsed" : "expanded"}
        data-variant={variant}
        data-mobile={isMobile || undefined}
        inert={isHidden || undefined}
        className={cn(
          "group/sidebar flex shrink-0 flex-col bg-sidebar text-sm text-sidebar-foreground",
          floating
            ? "rounded-xl border border-sidebar-border shadow-sm"
            : "border-r border-sidebar-border",
          isMobile
            ? cn(
                "absolute z-50 w-(--sidebar-width) max-w-[calc(100%-1.5rem)] shadow-lg transition-transform duration-300 motion-reduce:transition-none",
                EASE,
                floating ? "inset-y-2 left-2" : "inset-y-0 left-0",
                isHidden && "-translate-x-[calc(100%+1rem)]"
              )
            : cn(
                "w-(--sidebar-width) transition-[width] duration-300 data-[state=collapsed]:w-(--sidebar-width-icon) motion-reduce:transition-none",
                EASE,
                floating && "m-2 mr-0"
              ),
          className
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return

          if (event.key === "Escape" && isMobile && openMobile) {
            setOpenMobile(false)
            return
          }

          // Menus inside the sidebar handle their own keys.
          if ((event.target as HTMLElement).closest("[data-sidebar-menu]")) {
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
      >
        <InsideContext.Provider value={true}>{children}</InsideContext.Provider>
      </nav>
    </>
  )
}

/** True inside `SidebarHeader`, where the trigger can share the brand's spot. */
const HeaderContext = React.createContext(false)

/** A row at the top, usually `SidebarBrand` and `SidebarTrigger`. */
export function SidebarHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("group/header flex shrink-0 items-center p-2", className)}
      {...props}
    >
      <HeaderContext.Provider value={true}>{children}</HeaderContext.Provider>
    </div>
  )
}

export type SidebarBrandOptions = {
  /** A mark that reads at a small size; it stays while collapsed. */
  logo: React.ReactNode
  /** The name beside the logo. */
  name?: React.ReactNode
  href?: string
  /** Your router's link in place of an `a`, such as `<Link href="/" />`. */
  render?: React.ReactElement<Record<string, unknown>>
  className?: string
}

/**
 * The logo and name. Collapsed, only the logo shows, and pointing at it swaps
 * in the trigger beside it, so one spot does both jobs.
 */
export function SidebarBrand({
  logo,
  name,
  href,
  render,
  className,
}: SidebarBrandOptions) {
  const brandProps: Record<string, unknown> = {
    "data-slot": "sidebar-brand",
    "data-sidebar-item": href || render ? "" : undefined,
    className: cn(
      "flex h-8 min-w-8 flex-1 items-center gap-2 overflow-hidden rounded-md whitespace-nowrap text-sidebar-foreground transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset motion-reduce:transition-none",
      "group-data-[state=collapsed]/sidebar:group-hover/header:opacity-0 group-data-[state=collapsed]/sidebar:group-has-[[data-slot=sidebar-trigger]:focus-visible]/header:opacity-0",
      className,
      render?.props.className as string | undefined
    ),
  }

  const content = (
    <>
      <span
        aria-hidden={name ? true : undefined}
        className="flex size-8 shrink-0 items-center justify-center [&>svg]:size-5"
      >
        {logo}
      </span>
      {name && (
        <span className={cn("min-w-0 truncate font-medium", FADE)}>{name}</span>
      )}
    </>
  )

  if (render) {
    return React.cloneElement(render, brandProps, content)
  }

  if (href) {
    return (
      <a href={href} {...brandProps}>
        {content}
      </a>
    )
  }

  return <div {...brandProps}>{content}</div>
}

/** True inside `Sidebar`, where the trigger takes the sidebar's colors. */
const InsideContext = React.createContext(false)

/** True inside `SidebarContent`, where the sliding highlight shows hover. */
const ContentContext = React.createContext(false)

/** The part that scrolls. */
export function SidebarContent({
  className,
  children,
  onPointerOver,
  onPointerLeave,
  ...props
}: React.ComponentProps<"div">) {
  const { collapsed } = useSidebar()
  const ref = React.useRef<HTMLDivElement>(null)
  const highlight = React.useRef<HTMLDivElement>(null)

  // Folding moves every item, so the highlight would be in the wrong place.
  React.useEffect(() => {
    if (highlight.current) {
      highlight.current.dataset.visible = "false"
    }
  }, [collapsed])

  return (
    <div
      {...props}
      ref={ref}
      data-slot="sidebar-content"
      className={cn(
        "relative flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-2",
        className
      )}
      onPointerOver={(event) => {
        onPointerOver?.(event)
        if (event.pointerType === "mouse" && ref.current && highlight.current) {
          moveHighlight(ref.current, highlight.current, event.target)
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (highlight.current) {
          highlight.current.dataset.visible = "false"
        }
      }}
    >
      <div
        ref={highlight}
        aria-hidden
        data-visible="false"
        className="pointer-events-none absolute top-0 left-0 rounded-md bg-sidebar-accent/70 opacity-0 transition-[opacity,translate,width,height] duration-200 ease-out data-[visible=true]:opacity-100 motion-reduce:transition-opacity"
      />
      <ContentContext.Provider value={true}>{children}</ContentContext.Provider>
    </div>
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
        "flex shrink-0 flex-col gap-1 border-t border-sidebar-border p-2",
        className
      )}
      {...props}
    />
  )
}

export type SidebarGroupOptions = {
  /** Becomes a short rule while collapsed, but is still read by assistive technology. */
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
          className="relative flex h-8 items-center px-2 font-mono text-xs whitespace-nowrap text-muted-foreground"
        >
          <span className={cn("truncate", FADE)}>{label}</span>
          <span
            aria-hidden
            className="absolute inset-x-2 top-1/2 h-px bg-sidebar-border opacity-0 transition-opacity duration-200 group-data-[state=collapsed]/sidebar:opacity-100 motion-reduce:transition-none"
          />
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
  const inContent = React.useContext(ContentContext)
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
      ITEM,
      isNested ? "h-7" : "h-8",
      !inContent && "hover:bg-sidebar-accent",
      className,
      render?.props.className as string | undefined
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
      <span className={cn("min-w-0 flex-1 truncate", FADE)}>{children}</span>
      {badge !== undefined && (
        <>
          <span
            className={cn(
              "ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums",
              FADE
            )}
          >
            {badge}
          </span>
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-sidebar-primary opacity-0 transition-opacity duration-200 group-data-[state=collapsed]/sidebar:opacity-100 motion-reduce:transition-none"
          />
        </>
      )}
    </>
  )

  let element: React.ReactNode
  if (render) {
    element = React.cloneElement(render, itemProps, content)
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
  const inContent = React.useContext(ContentContext)
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const listId = React.useId()
  const open = openProp ?? ownOpen
  const shown = open && !collapsed

  const setSubmenuOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  return (
    <li className="flex flex-col">
      <button
        type="button"
        data-sidebar-item=""
        data-active={(active && !shown) || undefined}
        aria-expanded={shown}
        aria-controls={listId}
        className={cn(ITEM, "h-8", !inContent && "hover:bg-sidebar-accent")}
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
        <span className={cn("min-w-0 flex-1 truncate", FADE)}>{label}</span>
        <ChevronRightIcon
          aria-hidden
          className={cn(
            "ml-auto text-muted-foreground transition-[rotate,opacity] duration-200 group-data-[state=collapsed]/sidebar:opacity-0 motion-reduce:transition-none",
            shown && "rotate-90"
          )}
        />
      </button>

      {/* Animating grid rows from 0fr to 1fr opens it to its natural height. */}
      <div
        inert={!shown || undefined}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none",
          EASE,
          shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <SubmenuContext.Provider value={true}>
            <ul
              id={listId}
              className="m-0 ml-4 flex list-none flex-col gap-0.5 border-l border-sidebar-border py-0.5 pl-2"
            >
              {children}
            </ul>
          </SubmenuContext.Provider>
        </div>
      </div>
    </li>
  )
}

export type Workspace = {
  id: string
  name: string
  /** A line under the name, such as the plan. */
  description?: string
  /** Replaces the initial in the avatar. */
  icon?: React.ReactNode
}

export type SidebarWorkspaceSwitcherOptions = {
  workspaces: Workspace[]
  /** The id of the current workspace. */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Adds a button to create a workspace at the end of the menu. */
  onCreate?: () => void
  createLabel?: string
  searchPlaceholder?: string
  className?: string
}

/** Shows the current workspace and opens a menu to find and switch to another. */
export function SidebarWorkspaceSwitcher({
  workspaces,
  value: valueProp,
  defaultValue,
  onValueChange,
  onCreate,
  createLabel = "Create workspace",
  searchPlaceholder = "Find workspace...",
  className,
}: SidebarWorkspaceSwitcherOptions) {
  const { collapsed, showTip, hideTip } = useSidebar()
  const [ownValue, setOwnValue] = React.useState(
    defaultValue ?? workspaces[0]?.id
  )
  const [open, setOpen] = React.useState(false)
  const [upward, setUpward] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [highlighted, setHighlighted] = React.useState(0)
  const root = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const id = React.useId()

  const value = valueProp ?? ownValue
  const current = workspaces.find((each) => each.id === value) ?? workspaces[0]
  const results = filterWorkspaces(workspaces, query)
  const active = Math.min(highlighted, results.length - 1)

  const openMenu = () => {
    // In the lower half, such as the footer, the menu opens upward.
    const box = trigger.current?.getBoundingClientRect()
    const frame = trigger.current
      ?.closest("[data-slot=sidebar]")
      ?.getBoundingClientRect()
    setUpward(!!box && !!frame && box.top - frame.top > frame.height / 2)
    setQuery("")
    setHighlighted(
      Math.max(
        0,
        workspaces.findIndex((each) => each.id === value)
      )
    )
    setOpen(true)
    hideTip()
  }

  const close = (restoreFocus: boolean) => {
    setOpen(false)
    if (restoreFocus) trigger.current?.focus()
  }

  const choose = (workspace: Workspace) => {
    setOwnValue(workspace.id)
    onValueChange?.(workspace.id)
    close(true)
  }

  const highlight = (index: number) => {
    setHighlighted(index)
    list.current?.children[index]?.scrollIntoView({ block: "nearest" })
  }

  React.useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  React.useEffect(() => {
    if (!open) {
      return
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const showName = (element: HTMLElement) => {
    if (collapsed && !open && current) showTip(current.name, element)
  }

  return (
    <div
      ref={root}
      data-slot="sidebar-workspace-switcher"
      className={cn("relative", className)}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        data-sidebar-item=""
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        className="flex h-10 w-full items-center gap-2 overflow-hidden rounded-md px-1 text-left whitespace-nowrap transition-colors duration-150 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-inset aria-expanded:bg-sidebar-accent"
        onClick={() => (open ? close(false) : openMenu())}
        onPointerEnter={(event) => showName(event.currentTarget)}
        onPointerLeave={hideTip}
        onFocus={(event) => showName(event.currentTarget)}
        onBlur={hideTip}
      >
        <WorkspaceAvatar workspace={current} />
        <span className={cn("grid min-w-0 flex-1 leading-tight", FADE)}>
          <span className="sr-only">Switch workspace, current: </span>
          <span className="truncate font-medium">{current?.name}</span>
          {current?.description && (
            <span className="truncate text-xs text-muted-foreground">
              {current.description}
            </span>
          )}
        </span>
        <ChevronsUpDownIcon
          aria-hidden
          className={cn("size-4 shrink-0 text-muted-foreground", FADE)}
        />
      </button>

      <div
        id={`${id}-menu`}
        role="dialog"
        aria-label="Switch workspace"
        data-sidebar-menu=""
        data-state={open ? "open" : "closed"}
        className={cn(
          "absolute z-50 flex flex-col overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg duration-150 ease-out motion-reduce:transition-none",
          collapsed
            ? cn(
                "left-full ml-3 w-60",
                upward ? "bottom-0 origin-bottom-left" : "top-0 origin-top-left"
              )
            : cn(
                "inset-x-0",
                upward
                  ? "bottom-full mb-1 origin-bottom"
                  : "top-full mt-1 origin-top"
              ),
          // Visibility waits for the fade on the way out and none on the way in.
          open
            ? "visible scale-100 opacity-100 transition-[opacity,scale]"
            : "invisible scale-95 opacity-0 transition-[opacity,scale,visibility]"
        )}
      >
        <div className="flex items-center gap-2 border-b px-3">
          <SearchIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
          <input
            ref={input}
            role="combobox"
            aria-label="Find workspace"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              results[active] ? `${id}-option-${active}` : undefined
            }
            placeholder={searchPlaceholder}
            value={query}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            onChange={(event) => {
              setQuery(event.target.value)
              setHighlighted(0)
            }}
            onKeyDown={(event) => {
              const count = results.length

              if (event.key === "ArrowDown" && count > 0) {
                event.preventDefault()
                highlight((active + 1) % count)
              } else if (event.key === "ArrowUp" && count > 0) {
                event.preventDefault()
                highlight((active - 1 + count) % count)
              } else if (event.key === "Enter" && results[active]) {
                event.preventDefault()
                choose(results[active])
              } else if (event.key === "Escape") {
                event.preventDefault()
                close(true)
              }
            }}
          />
        </div>

        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-label="Workspaces"
          className="m-0 max-h-60 list-none overflow-y-auto p-1 empty:hidden"
          // Keeps focus in the search box, so choosing does not close the menu first.
          onMouseDown={(event) => event.preventDefault()}
        >
          {results.map((workspace, index) => (
            <li
              key={workspace.id}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === active}
              data-highlighted={index === active || undefined}
              className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground"
              onPointerMove={() => setHighlighted(index)}
              onClick={() => choose(workspace)}
            >
              <WorkspaceAvatar workspace={workspace} />
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate">{workspace.name}</span>
                {workspace.description && (
                  <span className="truncate text-xs text-muted-foreground">
                    {workspace.description}
                  </span>
                )}
              </span>
              {workspace.id === value && (
                <>
                  <CheckIcon aria-hidden className="size-4 shrink-0" />
                  <span className="sr-only">, current</span>
                </>
              )}
            </li>
          ))}
        </ul>

        {results.length === 0 && (
          <p className="m-0 px-3 py-6 text-center text-sm text-muted-foreground">
            No workspaces found.
          </p>
        )}

        {onCreate && (
          <div className="border-t p-1">
            <button
              type="button"
              className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 [&_svg]:size-4"
              onClick={() => {
                close(true)
                onCreate()
              }}
            >
              <PlusIcon aria-hidden />
              {createLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function WorkspaceAvatar({ workspace }: { workspace?: Workspace }) {
  return (
    <span
      aria-hidden
      className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sidebar-primary text-xs font-medium text-sidebar-primary-foreground [&_svg]:size-3.5"
    >
      {workspace?.icon ?? workspace?.name.trim().charAt(0).toUpperCase()}
    </span>
  )
}

/**
 * Opens and closes the sidebar. Put it in the sidebar's header to fold it in
 * place, and in the page header for phones, where the sidebar is a drawer.
 */
export function SidebarTrigger({
  className,
  onClick,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<"button">) {
  const {
    open,
    openMobile,
    isMobile,
    collapsed,
    toggle,
    sidebarId,
    shortcut,
    showTip,
    hideTip,
  } = useSidebar()
  const inside = React.useContext(InsideContext)
  const inHeader = React.useContext(HeaderContext)
  const isMac = useIsMac()
  const expanded = isMobile ? openMobile : open

  // The button has no visible label, so a tip names it on wide screens.
  const show = (element: HTMLElement) => {
    if (isMobile) return
    showTip(collapsed ? "Expand" : "Collapse", element, {
      always: true,
      shortcut: shortcut ? shortcutLabel(shortcut, isMac) : undefined,
    })
  }

  return (
    <button
      type="button"
      data-slot="sidebar-trigger"
      data-sidebar-item={inside ? "" : undefined}
      aria-label="Toggle sidebar"
      aria-controls={sidebarId}
      aria-expanded={expanded}
      aria-keyshortcuts={shortcut ? keyShortcuts(shortcut) : undefined}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors duration-150 outline-none focus-visible:ring-2 [&_svg]:size-4",
        inside
          ? "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring focus-visible:ring-inset"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50",
        // Collapsed beside a brand, it slides over the logo and shows on hover or focus.
        inHeader &&
          "relative z-10 transition-[margin,opacity,color,background-color] duration-200 group-hover/header:opacity-100! group-has-data-[slot=sidebar-brand]/header:group-data-[state=collapsed]/sidebar:-ml-8 group-has-data-[slot=sidebar-brand]/header:group-data-[state=collapsed]/sidebar:opacity-0 focus-visible:opacity-100! motion-reduce:transition-none",
        inHeader && EASE,
        className
      )}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) toggle()
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        show(event.currentTarget)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        hideTip()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        show(event.currentTarget)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        hideTip()
      }}
    >
      <SidebarToggleIcon open={expanded} />
    </button>
  )
}

/** A frame with a panel that widens when the sidebar opens and narrows when it closes. */
function SidebarToggleIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none">
      <rect
        x="2"
        y="3"
        width="20"
        height="18"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* The widths are px on purpose: viewBox units, not spacing-scale values. */}
      <rect
        x="5"
        y="6"
        rx="1"
        height="12"
        fill="currentColor"
        className={cn(
          "w-(--fill-width) transition-[width] duration-300 motion-reduce:transition-none",
          EASE,
          open ? "[--fill-width:6px]" : "[--fill-width:2px]"
        )}
      />
    </svg>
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
      className={cn("flex min-w-0 flex-1 flex-col overflow-auto", className)}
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

/** Workspaces whose name or description contains the query, ignoring case. */
export function filterWorkspaces(workspaces: Workspace[], query: string) {
  const needle = query.trim().toLowerCase()

  if (!needle) {
    return workspaces
  }

  return workspaces.filter((workspace) =>
    `${workspace.name} ${workspace.description ?? ""}`
      .toLowerCase()
      .includes(needle)
  )
}

/** How the shortcut reads on the keyboard in front of the user. */
export function shortcutLabel(key: string, mac: boolean) {
  return `${mac ? "⌘" : "Ctrl "}${key.toUpperCase()}`
}

function keyShortcuts(key: string) {
  const upper = key.toUpperCase()
  return `Meta+${upper} Control+${upper}`
}

/** Items that can take focus right now, in the order they appear. */
function focusableItems(root: HTMLElement | null) {
  if (!root) {
    return []
  }

  return Array.from(
    root.querySelectorAll<HTMLElement>("[data-sidebar-item]")
  ).filter(
    (element) => element.offsetParent !== null && !element.closest("[inert]")
  )
}

/** Slides the hover highlight under the item the pointer is over. */
function moveHighlight(
  content: HTMLElement,
  highlight: HTMLElement,
  target: EventTarget
) {
  const item =
    target instanceof Element
      ? target.closest<HTMLElement>("[data-sidebar-item]")
      : null

  if (!item || !content.contains(item) || item.closest("[inert]")) {
    return
  }

  const box = item.getBoundingClientRect()
  const frame = content.getBoundingClientRect()
  const appearing = highlight.dataset.visible !== "true"

  // Appearing, it fades in where it is rather than sliding from where it was.
  if (appearing) highlight.style.transitionProperty = "opacity"
  highlight.style.translate = `${box.left - frame.left + content.scrollLeft}px ${box.top - frame.top + content.scrollTop}px`
  highlight.style.width = `${box.width}px`
  highlight.style.height = `${box.height}px`
  if (appearing) {
    highlight.getBoundingClientRect()
    highlight.style.transitionProperty = ""
  }
  highlight.dataset.visible = "true"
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

const subscribeNever = () => () => {}

function useIsMac() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => true
  )
}
