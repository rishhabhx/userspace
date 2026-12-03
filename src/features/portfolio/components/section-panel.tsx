import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import type { SectionId } from "@/config/sections"
import { sectionHref, SECTIONS } from "@/config/sections"
import { Button } from "@/components/ui/button"
import { DocList } from "@/features/doc/components/doc-list"
import { getDocs } from "@/features/doc/data/documents"
import { EMPTY_STATES, ROADMAP } from "@/features/doc/data/roadmap"

import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

/** A home page panel listing the latest entries of a content section. */
export function SectionPanel({
  section,
  max = 4,
}: {
  section: SectionId
  max?: number
}) {
  // The home page shows finished work; testing has its own group in the index.
  const docs = getDocs(section).filter((doc) => !doc.metadata.testing)
  const { title, allLabel } = SECTIONS[section]

  const label =
    docs.length > 0 ? allLabel : ROADMAP[section] ? "See the plan" : title

  return (
    <Panel id={section}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${section}`}>{title}</a>
          {docs.length > 0 && <PanelTitleSup>({docs.length})</PanelTitleSup>}
          <PanelTitleCopy id={section} />
        </PanelTitle>
      </PanelHeader>

      {docs.length > 0 ? (
        <DocList section={section} docs={docs.slice(0, max)} headingAs="h3" />
      ) : (
        <p className="screen-line-bottom p-4 font-mono text-sm text-muted-foreground">
          {EMPTY_STATES[section]}
        </p>
      )}

      <div className="-mt-px flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href={sectionHref(section)} />}
        >
          {label}
          <ArrowRightIcon />
        </Button>
      </div>
    </Panel>
  )
}
