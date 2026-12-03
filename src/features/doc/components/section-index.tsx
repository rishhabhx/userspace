import type { Metadata } from "next"
import type { CollectionPage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import type { SectionId } from "@/config/sections"
import { docHref, sectionHref, SECTIONS } from "@/config/sections"
import { ogImageUrl, X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { getDocsInReadingOrder } from "@/features/doc/data/documents"
import { EMPTY_STATES, ROADMAP } from "@/features/doc/data/roadmap"
import type { Doc } from "@/features/doc/types/document"

import { CategorizedDocList } from "./categorized-doc-list"
import { RoadmapList } from "./roadmap-list"

export function getSectionMetadata(section: SectionId): Metadata {
  const { title, description } = SECTIONS[section]
  const url = sectionHref(section)
  const image = ogImageUrl(title, description)

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      url,
      type: "website",
      images: { url: image, width: 1200, height: 630, alt: title },
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      images: [image],
    },
  }
}

function getCollectionJsonLd(
  section: SectionId,
  docs: Doc[]
): WithContext<CollectionPage> {
  const { title, description } = SECTIONS[section]
  const url = absoluteUrl(sectionHref(section))

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": url,
    name: title,
    description,
    url,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: docs.length,
      itemListElement: docs.map((doc, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: doc.metadata.title,
        url: absoluteUrl(docHref(section, doc.slug)),
      })),
    },
    isPartOf: { "@id": JSON_LD_ID.website },
  }
}

/**
 * The index page of a section. `children` sits between the heading and the
 * list, and `list` replaces the default list.
 */
export function SectionIndex({
  section,
  children,
  list,
}: {
  section: SectionId
  children?: React.ReactNode
  list?: React.ReactNode
}) {
  const docs = getDocsInReadingOrder(section)
  const ready = docs.filter((doc) => !doc.metadata.testing)
  const testing = docs.filter((doc) => doc.metadata.testing)
  const { title, heading, description } = SECTIONS[section]
  const roadmap = ROADMAP[section]

  return (
    <div className="min-h-svh">
      <JsonLdScript data={getCollectionJsonLd(section, docs)} />
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          { name: "Home", href: "/" },
          { name: title, href: sectionHref(section) },
        ])}
      />

      <PageHeading>
        <PageHeadingTagline>{title}</PageHeadingTagline>
        <PageHeadingTitle>{heading}</PageHeadingTitle>
        <PageHeadingDescription>{description}</PageHeadingDescription>
      </PageHeading>

      <div className="h-4" />
      <div className="screen-line-bottom h-px" />

      {children}

      {ready.length > 0 ? (
        (list ?? <CategorizedDocList section={section} docs={ready} />)
      ) : (
        <EmptyState>{EMPTY_STATES[section]}</EmptyState>
      )}

      {testing.length > 0 && (
        <section aria-labelledby="testing-title">
          <div className="h-4" />
          <div className="screen-line-top screen-line-bottom flex items-baseline justify-between gap-4 p-4">
            <h2 id="testing-title" className="text-sm/none font-medium">
              Testing
            </h2>
            <span className="font-mono text-xs/none text-muted-foreground">
              not on the live site
            </span>
          </div>
          <CategorizedDocList section={section} docs={testing} level={3} />
        </section>
      )}

      <div className="h-4" />

      {roadmap && roadmap.length > 0 && (
        <>
          <RoadmapList items={roadmap} />
          <div className="h-4" />
        </>
      )}
    </div>
  )
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="screen-line-bottom flex flex-col gap-1 p-4 font-mono text-sm">
      <p>{children}</p>
      <p className="text-muted-foreground" aria-hidden>
        ~
      </p>
    </div>
  )
}
