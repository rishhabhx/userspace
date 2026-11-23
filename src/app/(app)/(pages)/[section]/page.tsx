import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { isSectionId, SECTION_IDS } from "@/config/sections"
import {
  getSectionMetadata,
  SectionIndex,
} from "@/features/doc/components/section-index"

export const dynamicParams = false

/** `components` and `writing` have their own pages. */
const OWN_PAGE = ["components", "writing"]

export function generateStaticParams() {
  return SECTION_IDS.filter((section) => !OWN_PAGE.includes(section)).map(
    (section) => ({ section })
  )
}

export async function generateMetadata({
  params,
}: PageProps<"/[section]">): Promise<Metadata> {
  const { section } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  return getSectionMetadata(section)
}

export default async function Page({ params }: PageProps<"/[section]">) {
  const { section } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  return <SectionIndex section={section} />
}
