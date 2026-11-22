import { getLatestNpmVersion } from "@/features/doc/lib/npm"
import type { Doc } from "@/features/doc/types/document"

import { StatusBadge } from "./status-badge"

/** Release facts of a package, tool or experiment; unknown ones are left out. */
export async function ProjectMeta({ doc }: { doc: Doc }) {
  const { status, npm, repo, demo, license, compatibility } = doc.metadata
  const version = npm ? await getLatestNpmVersion(npm) : null

  const fields: { label: string; value: React.ReactNode }[] = [
    { label: "Status", value: status && <StatusBadge status={status} /> },
    { label: "Latest", value: version },
    {
      label: "npm",
      // Linked only once the package really is there.
      value: version && (
        <ExternalLink href={`https://www.npmjs.com/package/${npm}`}>
          {npm}
        </ExternalLink>
      ),
    },
    {
      label: "Source",
      value: repo && (
        <ExternalLink href={`https://github.com/${repo}`}>{repo}</ExternalLink>
      ),
    },
    {
      label: "Demo",
      value: demo && (
        <ExternalLink href={demo}>{new URL(demo).host}</ExternalLink>
      ),
    },
    { label: "License", value: license },
    {
      label: "Compatibility",
      value: compatibility.length > 0 && compatibility.join(", "),
    },
  ].filter(({ value }) => Boolean(value))

  if (fields.length === 0) {
    return null
  }

  return (
    <div className="not-prose screen-line-top screen-line-bottom -mx-(--page-padding) my-8">
      <dl className="grid grid-cols-2 gap-px overflow-x-clip bg-line py-px sm:grid-cols-3">
        {fields.map(({ label, value }) => (
          <div
            key={label}
            className="flex min-w-0 flex-col gap-1 bg-background px-4 py-3"
          >
            <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
              {label}
            </dt>
            <dd className="font-mono text-[0.8125rem]/5">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ExternalLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a className="link-underline" href={href} target="_blank" rel="noopener">
      {children}
    </a>
  )
}
