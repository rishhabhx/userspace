export type Achievement = {
  id: string
  kind: "research" | "award" | "certification"
  title: string
  /** Publisher, venue or issuer */
  issuer?: string
  /** "YYYY-MM-DD", "YYYY-MM" or "YYYY" */
  date: string
  href?: string
}
