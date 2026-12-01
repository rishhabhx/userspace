"use client"

import React, { useCallback, useState } from "react"
import { copyText } from "@/utils/copy"
import { useRouter } from "@bprogress/next/app"
import {
  BookOpenIcon,
  BoxIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  FlaskConicalIcon,
  MonitorIcon,
  MoonStarIcon,
  PackageIcon,
  RssIcon,
  SquareTerminalIcon,
  SunMediumIcon,
  TypeIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useHotkeys } from "react-hotkeys-hook"

import type { SectionId } from "@/config/sections"
import { docHref, SECTION_IDS, sectionHref, SECTIONS } from "@/config/sections"
import { BRAND } from "@/config/site"
import { useClickSound } from "@/hooks/soundcn/use-click-sound"
import { useMutationObserver } from "@/hooks/use-mutation-observer"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { toast } from "@/components/ui/toast"
import { bitmapSvg, textBitmap } from "@/registry/lib/pixel-font"
import type { DocPreview } from "@/features/doc/types/document"
import { SOCIAL_ICONS } from "@/features/portfolio/components/social-link-icons"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"

import { BrandMark, getMarkSVG } from "./brand/mark"
import { NewsIcon, ReactIcon, SearchIcon } from "./icons"
import { Button } from "./ui/button"
import { Kbd, KbdGroup } from "./ui/kbd"

const SECTION_ICONS: Record<SectionId, React.ReactElement> = {
  components: <ReactIcon />,
  packages: <PackageIcon />,
  tools: <SquareTerminalIcon />,
  lab: <FlaskConicalIcon />,
  writing: <NewsIcon />,
  docs: <BookOpenIcon />,
}

type CommandLink = {
  title: string
  href: string
  icon: React.ReactElement
  shortcut?: string
  keywords?: string[]
  external?: boolean
}

const MENU_LINKS: CommandLink[] = [
  { title: "Home", href: "/", icon: <BrandMark />, shortcut: "GH" },
  ...SECTION_IDS.map((id) => ({
    title: SECTIONS[id].title,
    href: sectionHref(id),
    icon: SECTION_ICONS[id],
    shortcut: `G${SECTIONS[id].shortcut.toUpperCase()}`,
  })),
]

const HOME_LINKS: CommandLink[] = [
  ["About", "about"],
  ["Experience", "experience"],
  ["Open source", "open-source"],
  ["Stack", "stack"],
].map(([title, id]) => ({ title, href: `/#${id}`, icon: <BoxIcon /> }))

const SOCIAL_LINK_ITEMS: CommandLink[] = SOCIAL_LINKS.map((item) => ({
  title: item.title,
  href: item.href,
  icon: SOCIAL_ICONS[item.name],
  external: true,
}))

const OTHER_LINKS: CommandLink[] = [
  {
    title: "llms.txt",
    href: "/llms.txt",
    icon: <FileTextIcon />,
    external: true,
  },
  { title: "RSS feed", href: "/rss", icon: <RssIcon />, external: true },
]

const THEMES = [
  { value: "light", title: "Light", icon: <SunMediumIcon /> },
  { value: "dark", title: "Dark", icon: <MoonStarIcon /> },
  { value: "system", title: "System", icon: <MonitorIcon /> },
]

export function CommandMenu({
  docs,
  enabledHotkeys = false,
}: {
  docs: DocPreview[]
  enabledHotkeys?: boolean
}) {
  const router = useRouter()
  const { setTheme } = useTheme()
  const [click] = useClickSound()

  const [open, setOpen] = useState(false)
  const [action, setAction] = useState("Go to page")

  useHotkeys(
    "mod+k, slash",
    (event) => {
      event.preventDefault()
      setOpen((open) => !open)
    },
    { enabled: enabledHotkeys }
  )

  const handleLink = useCallback(
    ({ href, external }: CommandLink) => {
      setOpen(false)

      if (external) {
        window.open(href, "_blank", "noopener")
      } else {
        router.push(href)
      }
    },
    [router]
  )

  const handleCopy = (text: string, message: string) => {
    setOpen(false)
    copyText(text)
    toast.add({ type: "success", title: message })
  }

  const linkGroupProps = { onHighlight: setAction, onSelect: handleLink }

  return (
    <>
      <CommandMenuTrigger onClick={() => setOpen(true)} />

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search…" />

        <div className="rounded-xl bg-background ring-1 ring-border">
          <CommandList className="min-h-80 scroll-fade scroll-py-(--scroll-fade-size) scroll-fade-10">
            <CommandEmpty>No results found.</CommandEmpty>

            <CommandLinkGroup
              heading="Menu"
              links={MENU_LINKS}
              {...linkGroupProps}
            />

            {SECTION_IDS.map((id) => (
              <CommandLinkGroup
                key={id}
                heading={SECTIONS[id].title}
                links={docs
                  .filter((doc) => doc.section === id)
                  .map((doc) => ({
                    title: doc.title,
                    href: docHref(id, doc.slug),
                    icon: SECTION_ICONS[id],
                    keywords: [SECTIONS[id].itemLabel],
                  }))}
                {...linkGroupProps}
              />
            ))}

            <CommandLinkGroup
              heading="Home"
              links={HOME_LINKS}
              {...linkGroupProps}
            />

            <CommandLinkGroup
              heading="Links"
              links={SOCIAL_LINK_ITEMS}
              {...linkGroupProps}
            />

            <CommandGroup heading="Brand">
              <CommandMenuItem
                onHighlight={() => setAction("Copy")}
                onSelect={() => handleCopy(getMarkSVG(), "Mark copied as SVG")}
              >
                <BrandMark />
                Copy mark as SVG
              </CommandMenuItem>
              <CommandMenuItem
                onHighlight={() => setAction("Copy")}
                onSelect={() =>
                  handleCopy(
                    bitmapSvg(textBitmap(BRAND.name), 0.5),
                    "Wordmark copied as SVG"
                  )
                }
              >
                <TypeIcon />
                Copy wordmark as SVG
              </CommandMenuItem>
            </CommandGroup>

            <CommandGroup heading="Theme">
              {THEMES.map((theme) => (
                <CommandMenuItem
                  key={theme.value}
                  keywords={["theme"]}
                  onHighlight={() => setAction("Change theme")}
                  onSelect={() => {
                    click()
                    setOpen(false)
                    setTheme(theme.value)
                  }}
                >
                  {theme.icon}
                  {theme.title}
                </CommandMenuItem>
              ))}
            </CommandGroup>

            <CommandLinkGroup
              heading="Other"
              links={OTHER_LINKS}
              {...linkGroupProps}
            />
          </CommandList>
        </div>

        <CommandMenuFooter action={action} />
      </CommandDialog>
    </>
  )
}

export default CommandMenu

function CommandMenuTrigger(props: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="command-menu-trigger"
      className="gap-1.5 border-none px-1.5 text-muted-foreground will-change-[scale] select-none"
      variant="ghost"
      size="sm"
      {...props}
    >
      <SearchIcon />

      <span className="font-sans text-sm/4 font-medium sm:sr-only">
        Search…
      </span>

      {/* Tablets rarely have a keyboard, and the header has no room for the
      hint until lg. */}
      <KbdGroup className="hidden gap-0.75 lg:in-[.os-macos_&]:flex">
        <Kbd className="w-5 min-w-auto">⌘</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>

      <KbdGroup className="hidden gap-0.75 lg:not-[.os-macos_&]:flex">
        <Kbd>Ctrl</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>
    </Button>
  )
}

function CommandMenuItem({
  onHighlight,
  ...props
}: React.ComponentProps<typeof CommandItem> & {
  onHighlight: () => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  useMutationObserver(ref, (mutations) => {
    const isSelected = mutations.some(
      (mutation) =>
        mutation.attributeName === "aria-selected" &&
        ref.current?.getAttribute("aria-selected") === "true"
    )

    if (isSelected) {
      onHighlight()
    }
  })

  return <CommandItem ref={ref} {...props} />
}

function CommandLinkGroup({
  heading,
  links,
  onHighlight,
  onSelect,
}: {
  heading: string
  links: CommandLink[]
  onHighlight: (action: string) => void
  onSelect: (link: CommandLink) => void
}) {
  if (links.length === 0) {
    return null
  }

  return (
    <CommandGroup heading={heading}>
      {links.map((link) => (
        <CommandMenuItem
          key={link.href}
          // Titles repeat across sections; the value has to be unique.
          value={`${link.title} ${link.href}`}
          keywords={link.keywords}
          onHighlight={() =>
            onHighlight(link.external ? "Open link" : "Go to page")
          }
          onSelect={() => onSelect(link)}
        >
          {link.icon}
          <p className="line-clamp-1">{link.title}</p>
          {link.shortcut && (
            <CommandShortcut className="font-mono tracking-[0.2em] max-sm:hidden">
              {link.shortcut}
            </CommandShortcut>
          )}
        </CommandMenuItem>
      ))}
    </CommandGroup>
  )
}

function CommandMenuFooter({ action }: { action: string }) {
  return (
    <>
      <div className="flex h-10" />

      <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between gap-2 rounded-b-2xl px-4 text-xs font-medium">
        <BrandMark className="h-3 text-muted-foreground" />

        <div className="flex items-center gap-2 max-sm:hidden">
          <span>{action}</span>
          <Kbd>
            <CornerDownLeftIcon />
          </Kbd>
        </div>
      </div>
    </>
  )
}
