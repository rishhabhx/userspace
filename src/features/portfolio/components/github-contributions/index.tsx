import { GITHUB_USERNAME } from "@/config/site"
import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"

import { Panel } from "../panel"
import { GitHubContributionGraph } from "./graph"

export async function GitHubContributions() {
  if (!GITHUB_USERNAME) {
    return null
  }

  const contributions = await getGitHubContributions(GITHUB_USERNAME)

  if (contributions.length === 0) {
    return null
  }

  return (
    <Panel className="screen-line-top-none">
      <h2 className="sr-only">GitHub contributions</h2>

      <GitHubContributionGraph
        username={GITHUB_USERNAME}
        data={contributions}
      />
    </Panel>
  )
}
