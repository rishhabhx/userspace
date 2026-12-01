export type User = {
  firstName: string
  lastName: string
  /** Preferred public-facing name */
  displayName: string
  bio: string
  /** Short phrases swapped in the profile header */
  taglines: string[]
  /** Where the work lives, shown like a path */
  directory: string
  /** General location for display */
  location: string
  /** Base64 encoded, so it never appears as plain text in the served HTML */
  emailB64?: string
  jobTitle: string
  jobs: {
    title: string
    company: string
    /** Anchors to the matching entry in `experiences.tsx` */
    experienceId: string
  }[]
  /** Supports Markdown */
  about: string
  /** IANA time zone; shows the local time when set */
  timeZone?: string
  keywords: string[]
}
