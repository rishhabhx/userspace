import { unstable_cache } from "next/cache"

import type { Activity } from "@/components/primitives/contribution-graph"

// https://github.com/grubersjoe/github-contributions-api
const API_URL = "https://github-contributions-api.jogruber.de/v4"

type GitHubContributionsResponse = {
  contributions: Activity[]
}

export const getCachedContributions = unstable_cache(
  async (username: string) => {
    const res = await fetch(`${API_URL}/${username}?y=last`)
    if (!res.ok) {
      return []
    }
    const data = (await res.json()) as GitHubContributionsResponse
    return data.contributions ?? []
  },
  ["github-contributions"],
  { revalidate: 86400 } // Cache for 1 day (86400 seconds)
)
