import { unstable_cache } from "next/cache"

import { SOURCE_REPO } from "@/config/site"
import { GitHubStars } from "@/components/github-stars"

const getStargazerCount = unstable_cache(
  async (repo: string) => {
    try {
      const token = process.env.GITHUB_API_TOKEN
      const response = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: {
          Accept: "application/vnd.github+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })

      if (!response.ok) {
        return 0
      }

      const json = (await response.json()) as { stargazers_count?: number }
      return Number(json?.stargazers_count) || 0
    } catch {
      return 0
    }
  },
  ["github-stargazer-count"],
  { revalidate: 86400 } // Cache for 1 day (86400 seconds)
)

export async function NavItemGitHub() {
  if (!SOURCE_REPO) {
    return null
  }

  return (
    <GitHubStars
      repo={SOURCE_REPO}
      stargazersCount={await getStargazerCount(SOURCE_REPO)}
    />
  )
}
