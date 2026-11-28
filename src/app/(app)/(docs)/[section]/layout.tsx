import { notFound } from "next/navigation"

import { docHref, isSectionId } from "@/config/sections"
import { Sidebar, SidebarContent } from "@/components/sidebar"
import { DocGrid, DocLeftCol } from "@/features/doc/components/doc-layout"
import { DocPageRoot } from "@/features/doc/components/doc-page-root"
import { getDocsInReadingOrder } from "@/features/doc/data/documents"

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
              <SidebarContent
                items={getDocsInReadingOrder(section).map((doc) => ({
                  title: doc.metadata.title,
                  href: docHref(section, doc.slug),
                  isNew: doc.metadata.new,
                }))}
              />
            </Sidebar>
          )}
        </DocLeftCol>

        {children}
      </DocGrid>
    </DocPageRoot>
  )
}
