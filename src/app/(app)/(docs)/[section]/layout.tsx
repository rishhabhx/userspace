import type { Route } from "next"
import { notFound } from "next/navigation"

import type { SectionId } from "@/config/sections"
import { docHref, isSectionId } from "@/config/sections"
import type { MenuGroup } from "@/components/sidebar"
import { Sidebar, SidebarContent } from "@/components/sidebar"
import { DocGrid, DocLeftCol } from "@/features/doc/components/doc-layout"
import { DocPageRoot } from "@/features/doc/components/doc-page-root"
import { getDocsInReadingOrder } from "@/features/doc/data/documents"
import { groupRegistryDocs } from "@/features/doc/lib/registry-groups"
import type { Doc } from "@/features/doc/types/document"

export default async function SectionDocsLayout({
  children,
  params,
}: LayoutProps<"/[section]">) {
  const { section } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  return (
    <DocPageRoot>
      <DocGrid>
        <DocLeftCol className="-translate-x-1 pb-3.75">
          {/* Posts are read one at a time; references are browsed. */}
          {section !== "writing" && (
            <Sidebar>
              <SidebarContent groups={getMenuGroups(section)} />
            </Sidebar>
          )}
        </DocLeftCol>

        {children}
      </DocGrid>
    </DocPageRoot>
  )
}

/** The registry reads as its index page does: by category, testing last. */
function getMenuGroups(section: SectionId): MenuGroup<Route>[] {
  const docs = getDocsInReadingOrder(section)
  const toItem = (doc: Doc) => ({
    title: doc.metadata.title,
    href: docHref(section, doc.slug),
    isNew: doc.metadata.new,
  })

  if (section !== "registry") {
    return [{ key: section, items: docs.map(toItem) }]
  }

  return [false, true].flatMap((testing) =>
    groupRegistryDocs(
      docs.filter((doc) => doc.metadata.testing === testing)
    ).map((group) => ({
      key: `${testing ? "testing-" : ""}${group.id}`,
      title: group.title,
      testing,
      items: group.entries.map(toItem),
    }))
  )
}
