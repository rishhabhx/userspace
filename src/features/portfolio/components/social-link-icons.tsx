import {
  DiscordIcon,
  GitHubIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/icons"
import type { SocialName } from "@/features/portfolio/data/social-links"

/**
 * Presentation binding for social profiles, kept apart so the data layer stays
 * JSX-free. Keyed by `SocialName`, so it stays exhaustive.
 */
export const SOCIAL_ICONS: Record<SocialName, React.JSX.Element> = {
  x: <XIcon />,
  github: <GitHubIcon />,
  linkedin: <LinkedInIcon />,
  discord: <DiscordIcon />,
}
