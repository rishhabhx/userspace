"use client"

import { copyText } from "@/utils/copy"
import { ArrowUpRight, Type } from "lucide-react"

import { BRAND } from "@/config/site"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { toast } from "@/components/ui/toast"
import { bitmapSvg, textBitmap } from "@/registry/lib/pixel-font"

import { BrandMark, getMarkSVG } from "./mark"

export function BrandContextMenu({ children }: { children: React.ReactNode }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>

      <ContextMenuContent className="w-fit">
        <ContextMenuItem render={<a href="/" target="_blank" />}>
          <ArrowUpRight />
          Open Link in New Tab
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={() => {
            copyText(getMarkSVG())
            toast.add({ type: "success", title: "Mark as SVG copied" })
          }}
        >
          <BrandMark />
          Copy Mark as SVG
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => {
            copyText(bitmapSvg(textBitmap(BRAND.name), 0.5))
            toast.add({ type: "success", title: "Wordmark as SVG copied" })
          }}
        >
          <Type />
          Copy Wordmark as SVG
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default BrandContextMenu
