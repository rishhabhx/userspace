import { SOURCE_URL } from "@/config/site"
import { USER } from "@/features/portfolio/data/user"

import packageJson from "../../package.json"

/**
 * Reads the Vercel deployment environment variables, which are server-side
 * only. Do not import this from a client component.
 */

const SHORT_SHA_LENGTH = 7

export type BuildEnvironment = "production" | "preview" | "development"

export type BuildInfo = {
  commitShortSha: string | null
  commitUrl: string | null
  environment: BuildEnvironment
  /** YYYY-MM-DD */
  date: string
}

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: USER.timeZone ?? "UTC",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** Stamped by `next.config.ts` at build time. */
const BUILD_DATE = dateFormatter.format(
  process.env.BUILD_TIMESTAMP
    ? new Date(process.env.BUILD_TIMESTAMP)
    : new Date()
)

function resolveEnvironment(): BuildEnvironment {
  const vercelEnv = process.env.VERCEL_ENV
  return vercelEnv === "production" || vercelEnv === "preview"
    ? vercelEnv
    : "development"
}

export function getBuildInfo(): BuildInfo {
  const commitSha = process.env.VERCEL_GIT_COMMIT_SHA

  return {
    commitShortSha: commitSha?.slice(0, SHORT_SHA_LENGTH) ?? null,
    commitUrl:
      commitSha && SOURCE_URL ? `${SOURCE_URL}/commit/${commitSha}` : null,
    environment: resolveEnvironment(),
    date: BUILD_DATE,
  }
}

const STACK_DEPENDENCIES = [
  "next",
  "react",
  "@base-ui/react",
  "shadcn",
  "tailwindcss",
]

const declaredVersions: Record<string, string | undefined> = {
  ...packageJson.dependencies,
  ...packageJson.devDependencies,
}

export type StackEntry = {
  name: string
  version: string
}

export function getStack(): StackEntry[] {
  return STACK_DEPENDENCIES.flatMap((name) => {
    // Drops the range prefix, so `^4.3.3` reads as a version.
    const version = declaredVersions[name]?.replace(/^[^\d]*/, "")
    return version ? [{ name, version }] : []
  })
}
