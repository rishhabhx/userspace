import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { publishedItems } from "@/registry"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import type { Thing, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import type { SectionId } from "@/config/sections"
import { docHref, sectionHref, SECTIONS } from "@/config/sections"
import { LICENSE, ogImageUrl, SOURCE_URL, X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Prose } from "@/components/ui/typography"
import { MDX } from "@/components/mdx"
import { TOCInline } from "@/components/toc-inline"
import { TOCMinimap } from "@/components/toc-minimap"
import { DocKeyboardShortcuts } from "@/features/doc/components/doc-keyboard-shortcuts"
import {
  DocContentCol,
  DocRightCol,
} from "@/features/doc/components/doc-layout"
import { DocNeighbourNav } from "@/features/doc/components/doc-neighbour-nav"
import { LLMCopyButtonWithViewOptions } from "@/features/doc/components/doc-page-actions"
import { DocShareMenu } from "@/features/doc/components/doc-share-menu"
import {
  findNeighbour,
  getDoc,
  getDocsInReadingOrder,
} from "@/features/doc/data/documents"
import { getDocContent } from "@/features/doc/lib/doc-content"
import { TESTING_NOTICE } from "@/features/doc/lib/frontmatter"
import type { Doc } from "@/features/doc/types/document"

import { TestingBadge } from "./doc-list"
import { PostByline, PostSeries, RelatedPosts } from "./post-extras"
import { ProjectMeta } from "./project-meta"

export function getDocMetadata(section: SectionId, slug: string): Metadata {
  const doc = getDoc(section, slug)

  if (!doc) {
    notFound()
  }

  const { title, description, image, createdAt, updatedAt } = doc.metadata
  const url = docHref(section, slug)
  const ogImage = image ?? ogImageUrl(title, description)

  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "text/markdown": `${url}.md` },
    },
    openGraph: {
      url,
      type: "article",
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
      images: { url: ogImage, width: 1200, height: 630, alt: title },
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      images: [ogImage],
    },
  }
}

function getDocJsonLd(doc: Doc): WithContext<Thing> {
  const { title, description, image, createdAt, updatedAt } = doc.metadata
  const url = absoluteUrl(docHref(doc.section, doc.slug))

  const common = {
    "@context": "https://schema.org",
    "@id": url,
    url,
    name: title,
    headline: title,
    description,
    image: absoluteUrl(image ?? ogImageUrl(title, description)),
    datePublished: new Date(createdAt).toISOString(),
    dateModified: new Date(updatedAt).toISOString(),
    author: { "@id": JSON_LD_ID.person },
    isPartOf: {
      "@type": "CollectionPage",
      "@id": absoluteUrl(sectionHref(doc.section)),
      name: SECTIONS[doc.section].title,
    },
  } as const

  if (doc.section === "writing") {
    return { ...common, "@type": "BlogPosting", mainEntityOfPage: url }
  }

  if (doc.section === "registry") {
    return {
      ...common,
      "@type": "SoftwareSourceCode",
      programmingLanguage: "TypeScript",
      ...(SOURCE_URL ? { codeRepository: SOURCE_URL } : {}),
      ...(LICENSE.url ? { license: LICENSE.url } : {}),
    }
  }

  return { ...common, "@type": "TechArticle" }
}

export async function DocPage({
  section,
  slug,
}: {
  section: SectionId
  slug: string
}) {
  const doc = getDoc(section, slug)

  if (!doc) {
    notFound()
  }

  const { title, itemLabel } = SECTIONS[section]
  const isPost = section === "writing"
  const isComponent =
    section === "registry" &&
    publishedItems.some(
      (item) => item.name === slug && item.type === "registry:component"
    )

  const content = getDocContent(doc)
  const toc = getTableOfContents(content)

  const { previous, next } = findNeighbour(getDocsInReadingOrder(section), slug)

  return (
    <>
      <DocContentCol>
        <JsonLdScript data={getDocJsonLd(doc)} />
        <JsonLdScript
          data={jsonLdBreadcrumbList([
            { name: "Home", href: "/" },
            { name: title, href: sectionHref(section) },
            { name: doc.metadata.title, href: docHref(section, slug) },
          ])}
        />

        <DocKeyboardShortcuts
          previous={previous && docHref(section, previous.slug)}
          next={next && docHref(section, next.slug)}
        />

        <div className="screen-dashed-line-bottom after:opacity-80">
          <div className="screen-line-bottom h-px overflow-x-clip" />
        </div>

        <div className="flex items-center justify-between p-2 pl-4">
          <Button
            className="h-7 gap-2 border-none px-0 tracking-wider text-muted-foreground hover:text-foreground hover:no-underline"
            variant="link"
            size="sm"
            nativeButton={false}
            render={
              <Link href={sectionHref(section)}>
                <ArrowLeftIcon />
                {title}
              </Link>
            }
          />

          <div className="flex items-center gap-2">
            <LLMCopyButtonWithViewOptions
              section={section}
              slug={slug}
              isComponent={isComponent}
            />

            <DocShareMenu
              title={doc.metadata.title}
              url={docHref(section, slug)}
            />

            {previous && (
              <NeighbourButton
                doc={previous}
                label={`Previous ${itemLabel}`}
                icon={<ArrowLeftIcon />}
              />
            )}

            {next && (
              <NeighbourButton
                doc={next}
                label={`Next ${itemLabel}`}
                icon={<ArrowRightIcon />}
              />
            )}
          </div>
        </div>

        <div className="screen-dashed-line-top screen-dashed-line-bottom before:opacity-80 after:opacity-80">
          <div className="screen-line-top screen-line-bottom overflow-x-clip py-px">
            <div className="h-4" />
          </div>
        </div>

        <div className="screen-dashed-line-bottom after:opacity-80">
          <h1
            data-slot="doc-title"
            className="screen-line-bottom overflow-x-clip px-4 text-4xl font-medium tracking-tight text-balance"
          >
            {doc.metadata.title}
          </h1>
        </div>

        <Prose className="px-(--page-padding) py-8 [--page-padding:--spacing(4)]">
          <p className="text-muted-foreground">{doc.metadata.description}</p>

          {doc.metadata.testing && (
            <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
              <TestingBadge className="text-foreground" />
              {TESTING_NOTICE}
            </p>
          )}

          {isPost ? (
            <>
              <PostByline doc={doc} />
              <PostSeries doc={doc} />
            </>
          ) : (
            <ProjectMeta doc={doc} />
          )}

          <TOCInline className="mt-[1.25em] lg:hidden" items={toc} />

          <div>
            <MDX code={content} />
          </div>
        </Prose>

        {isPost && <RelatedPosts doc={doc} />}

        <DocNeighbourNav previous={previous} next={next} />

        <div className="screen-dashed-line-top before:opacity-80">
          <div className="screen-line-top h-4 overflow-x-clip" />
        </div>
      </DocContentCol>

      <DocRightCol className="flex flex-col pb-3.75">
        <div className="sticky top-[calc(var(--doc-cols-top,0)+(--spacing(3)))] translate-x-2 opacity-0 in-data-doc-cols-ready:opacity-100">
          <TOCMinimap items={toc} />
        </div>
      </DocRightCol>
    </>
  )
}

function NeighbourButton({
  doc,
  label,
  icon,
}: {
  doc: Doc
  label: string
  icon: React.ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            className="size-7 border-none"
            variant="secondary"
            size="icon-sm"
            nativeButton={false}
            render={
              <Link href={docHref(doc.section, doc.slug)} aria-label={label}>
                {icon}
              </Link>
            }
          />
        }
      />
      <TooltipContent className="pr-2 pl-3">
        <div className="flex items-center gap-3">
          {label}
          <Kbd>{icon}</Kbd>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}
