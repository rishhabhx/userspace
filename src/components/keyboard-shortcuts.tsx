"use client"

import type { Route } from "next"
import { useRouter } from "@bprogress/next/app"
import { useHotkeys } from "react-hotkeys-hook"

import { SECTION_IDS, sectionHref, SECTIONS } from "@/config/sections"

export function KeyboardShortcuts() {
  return (
    <>
      <Shortcut keys="g>h" href="/" />
      {SECTION_IDS.map((id) => (
        <Shortcut
          key={id}
          keys={`g>${SECTIONS[id].shortcut}`}
          href={sectionHref(id)}
        />
      ))}
    </>
  )
}

function Shortcut({ keys, href }: { keys: string; href: Route }) {
  const router = useRouter()

  useHotkeys(keys, () => router.push(href))

  return null
}
