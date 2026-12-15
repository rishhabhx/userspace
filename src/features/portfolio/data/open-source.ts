export type Contribution = {
  /** `owner/name` */
  repo: string
  /** As written on the pull request. */
  title: string
  href: string
  /** "YYYY-MM-DD" it was opened. */
  date: string
  /** Open pull requests are shown as open, never as merged. */
  state: "open" | "merged"
}

/** Pull requests to other projects, newest first. */
export const CONTRIBUTIONS: Contribution[] = [
  {
    repo: "agentscope-ai/agentscope",
    title:
      "fix(formatter): reject remote file URLs for Volcengine audio on POSIX",
    href: "https://github.com/agentscope-ai/agentscope/pull/4462",
    date: "2026-12-01",
    state: "merged",
  },
  {
    repo: "payloadcms/payload",
    title:
      "fix: apply global beforeRead hooks to version data in findGlobalVersionByID",
    href: "https://github.com/payloadcms/payload/pull/20130",
    date: "2026-12-01",
    state: "open",
  },
]

/** Projects to contribute to. Intentions, and presented as such. */
export const ON_THE_RADAR = ["OpenCode", "Codex", "OpenHands", "Excalidraw"]
