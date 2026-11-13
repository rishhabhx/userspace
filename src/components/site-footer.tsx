import { BRAND, LICENSE, SOURCE_URL } from "@/config/site"
import type { BuildInfo } from "@/lib/build-info"
import { getBuildInfo, getStack } from "@/lib/build-info"
import { cn } from "@/lib/utils"
import { FooterWordmark } from "@/components/brand/footer-wordmark"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

// Precomputed by `pnpm registry:build`, so the count costs no registry import.
import registryStats from "../../registry-stats.json"

export function SiteFooter() {
  const build = getBuildInfo()
  const stack = getStack()

  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto border-x border-x-line group-has-data-[slot=layout-wide]/layout:container md:max-w-3xl">
        <div className="screen-line-top screen-line-bottom before:z-1">
          <div className="stripe-divider h-12" />
        </div>

        <div className="relative">
          <div className="screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-4 py-3">
            <span className="text-3xl/none font-medium tracking-tight">
              {BRAND.name}
            </span>
            <span className="text-sm text-muted-foreground">
              {BRAND.description}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-line font-mono md:grid-cols-4">
            <Field label="Author">{USER.displayName}</Field>

            <Field label="Build">
              <BuildValue build={build} />
            </Field>

            <Field label="Date">
              <time dateTime={build.date}>{build.date}</time>
            </Field>

            <Field label="Registry">
              {registryStats.total}{" "}
              {registryStats.total === 1 ? "item" : "items"}
            </Field>

            <Field label="Source code">
              <MaybeLink href={SOURCE_URL}>
                {SOURCE_URL ? "GitHub" : "not published yet"}
              </MaybeLink>
            </Field>

            <Field label="License">
              <MaybeLink href={LICENSE.url}>{LICENSE.name}</MaybeLink>
            </Field>

            <Field label="Typeface">
              <MaybeLink href="https://vercel.com/font">Geist</MaybeLink>
            </Field>

            <Field label="Feed">
              <MaybeLink href="/rss">RSS</MaybeLink>
            </Field>

            <Field className="col-span-2" label="Stack">
              <ul className="flex flex-col gap-1">
                {stack.map(({ name, version }) => (
                  <li key={name}>
                    {name}@{version}
                  </li>
                ))}
              </ul>
            </Field>

            <Field
              className={cn(SOCIAL_LINKS.length === 0 && "col-span-2")}
              label="For agents"
            >
              <ul className="flex flex-col gap-1">
                <li>
                  <MaybeLink href="/llms.txt">llms.txt</MaybeLink>
                </li>
                <li>
                  <MaybeLink href="/index.md">index.md</MaybeLink>
                </li>
              </ul>
            </Field>

            {SOCIAL_LINKS.length > 0 && (
              <Field label="Links">
                <ul className="flex flex-col gap-1">
                  {SOCIAL_LINKS.map((link) => (
                    <li key={link.name}>
                      <MaybeLink href={link.href}>{link.title}</MaybeLink>
                    </li>
                  ))}
                </ul>
              </Field>
            )}
          </dl>
        </div>
      </div>

      <FooterWordmark />

      <div className="h-(--fade-bottom-height)" />
      <div className="pb-[env(safe-area-inset-bottom,0)]" />
    </footer>
  )
}

function MaybeLink({
  href,
  children,
}: {
  href: string | null
  children: React.ReactNode
}) {
  if (!href) {
    return <span className="text-muted-foreground">{children}</span>
  }

  return (
    <a className="link-underline" href={href} target="_blank" rel="noopener">
      {children}
    </a>
  )
}

function BuildValue({ build }: { build: BuildInfo }) {
  if (!build.commitShortSha) {
    return <span className="text-muted-foreground">local</span>
  }

  return (
    <>
      <MaybeLink href={build.commitUrl}>{build.commitShortSha}</MaybeLink>
      {build.environment === "preview" && (
        <span className="text-muted-foreground"> (preview)</span>
      )}
    </>
  )
}

function Field({
  className,
  label,
  children,
}: {
  className?: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 bg-background px-4 py-3",
        className
      )}
    >
      <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="flex-1 text-sm">{children}</dd>
    </div>
  )
}
