import { CodeXmlIcon } from "lucide-react"

import type { User } from "@/features/portfolio/types/user"

import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"

export function JobItem({
  title,
  company,
  experienceId,
}: User["jobs"][number]) {
  return (
    <IntroItem>
      <IntroItemIcon>
        <CodeXmlIcon />
      </IntroItemIcon>

      <IntroItemContent>
        {title} <span aria-label="at">@</span>
        <IntroItemLink
          className="ml-0.5 font-medium"
          href={`#experience-${experienceId}`}
          target="_self"
          rel=""
        >
          {company}
        </IntroItemLink>
      </IntroItemContent>
    </IntroItem>
  )
}
