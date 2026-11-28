import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { isSectionId } from "@/config/sections"
import { DocPage, getDocMetadata } from "@/features/doc/components/doc-page"
import { getAllDocs } from "@/features/doc/data/documents"

export const dynamicParams = false

export function generateStaticParams() {
  return getAllDocs().map(({ section, slug }) => ({ section, slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/[section]/[slug]">): Promise<Metadata> {
  const { section, slug } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  return getDocMetadata(section, slug)
}

export default async function Page({ params }: PageProps<"/[section]/[slug]">) {
  const { section, slug } = await params

  if (!isSectionId(section)) {
    notFound()
  }

  return <DocPage section={section} slug={slug} />
}
