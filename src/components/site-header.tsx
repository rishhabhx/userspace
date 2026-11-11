import dynamic from "next/dynamic"
import Link from "next/link"

import { MAIN_NAV, SOURCE_URL } from "@/config/site"
import { Separator } from "@/components/ui/separator"
import { BrandMark } from "@/components/brand/mark"
import { NavDesktop } from "@/components/nav-desktop"
import { NavItemGitHub } from "@/components/nav-item-github"
import { ThemeToggle } from "@/components/theme-toggle"
import { getDocPreviews } from "@/features/doc/data/documents"

const BrandContextMenu = dynamic(
  () => import("@/components/brand/brand-context-menu")
)

const CommandMenu = dynamic(() => import("@/components/command-menu"))

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 h-(--header-height) max-w-screen overflow-x-clip bg-background px-2 pt-1">
      <div className="screen-line-top screen-line-bottom mx-auto flex h-full items-center gap-2 border-x border-x-line pr-2 pl-4 group-has-data-[slot=layout-wide]/layout:container after:z-1 sm:gap-4 md:max-w-3xl">
        <BrandContextMenu>
          <Link href="/" aria-label="Home">
            <BrandMark className="h-5 shrink-0" />
          </Link>
        </BrandContextMenu>

        <div className="flex-1" />

        <NavDesktop items={MAIN_NAV} />

        <div className="flex items-center max-sm:*:data-[slot=command-menu-trigger]:hidden">
          <Separator
            orientation="vertical"
            className="mr-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
          />
          <CommandMenu docs={getDocPreviews()} enabledHotkeys />
          <Separator
            orientation="vertical"
            className="mx-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
          />
          {SOURCE_URL && (
            <>
              <NavItemGitHub />
              <Separator
                orientation="vertical"
                className="mx-2 data-vertical:h-5 data-vertical:self-center"
              />
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
