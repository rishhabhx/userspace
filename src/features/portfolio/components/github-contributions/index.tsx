import { Suspense } from "react"

import { GITHUB_USERNAME } from "@/config/site"
import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"

import { Panel } from "../panel"
import { GitHubContributionFallback, GitHubContributionGraph } from "./graph"

export function GitHubContributions() {
  if (!GITHUB_USERNAME) {
    return null
  }

  return (
    <Panel>
      <h2 className="sr-only">GitHub contributions</h2>

      <Suspense fallback={<GitHubContributionFallback />}>
        <GitHubContributionGraph
          username={GITHUB_USERNAME}
          contributions={getGitHubContributions(GITHUB_USERNAME)}
        />
      </Suspense>
    </Panel>
  )
}
