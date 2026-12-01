import { notFound } from "next/navigation"

import { isSectionId } from "@/config/sections"
import { markdownResponse } from "@/lib/markdown-response"
import { getAllDocs, getDoc } from "@/features/doc/data/documents"
import { getLLMText } from "@/features/doc/lib/get-llm-text"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return getAllDocs().map(({ section, slug }) => ({ section, slug }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ section: string; slug: string }> }
) {
  const { section, slug } = await params
  const doc = isSectionId(section) ? getDoc(section, slug) : undefined

  if (!doc) {
    notFound()
  }

  return markdownResponse(await getLLMText(doc), { negotiated: true })
}
