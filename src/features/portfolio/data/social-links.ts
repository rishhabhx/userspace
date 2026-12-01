import type { SocialProfile } from "@/features/portfolio/types/social-links"

export type SocialName = "github" | "x" | "linkedin" | "discord"

/**
 * Every surface (home, footer, command menu, JSON-LD) reads this list and hides
 * what is missing.
 */
const SOCIAL: Partial<Record<SocialName, SocialProfile>> = {
  github: {
    title: "GitHub",
    handle: "rishhabhx",
    href: "https://github.com/rishhabhx",
    sameAs: true,
  },
  x: {
    title: "X",
    handle: "@rishabhhx_",
    href: "https://x.com/rishabhhx_",
    sameAs: true,
  },
  linkedin: {
    title: "LinkedIn",
    handle: "rishabh-prashar-996b902b0",
    href: "https://www.linkedin.com/in/rishabh-prashar-996b902b0/",
    sameAs: true,
  },
  discord: {
    title: "Discord",
    handle: "crimzonwq",
    href: "https://discord.com/users/1005804673443299459",
  },
}

export type SocialLink = SocialProfile & { name: SocialName }

export const SOCIAL_LINKS: SocialLink[] = (
  Object.entries(SOCIAL) as [SocialName, SocialProfile][]
).map(([name, profile]) => ({ name, ...profile }))
