import "server-only"

import { getCachedContributions } from "@/features/portfolio/data/get-cached-contributions"

export function getGitHubContributions(username: string) {
  return getCachedContributions(username)
}
