import "server-only"

import { unstable_cache } from "next/cache"

import type { Activity } from "@/components/primitives/contribution-graph"

// https://github.com/grubersjoe/github-contributions-api
const API_URL = "https://github-contributions-api.jogruber.de/v4"

const TIMEOUT_MS = 10_000

const fetchContributions = unstable_cache(
  async (username: string) => {
    const response = await fetch(`${API_URL}/${username}?y=last`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    // Throwing keeps a failure out of the cache, so the next render retries.
    if (!response.ok) {
      throw new Error(`Failed to fetch contributions: ${response.status}`)
    }

    const json = (await response.json()) as { contributions?: Activity[] }
    return json.contributions ?? []
  },
  ["github-contributions"],
  { revalidate: 86400 } // 1 day
)

/** Empty when the API is unavailable, so it can never fail a build. */
export async function getGitHubContributions(
  username: string
): Promise<Activity[]> {
  try {
    return await fetchContributions(username)
  } catch {
    return []
  }
}
