export type Contribution = {
  /** `owner/name` */
  repo: string
  title: string
  /** Link to the merged pull request */
  href: string
  /** "YYYY-MM-DD" */
  date: string
}

/** Merged contributions only, newest first. */
export const CONTRIBUTIONS: Contribution[] = []

/** Projects to contribute to. Intentions, and presented as such. */
export const ON_THE_RADAR = ["OpenCode", "Codex", "OpenHands", "Excalidraw"]
