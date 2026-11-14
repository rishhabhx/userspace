import { CodeXmlIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "asklexy",
    companyName: "AskLexy",
    isCurrentEmployer: true,
    positions: [
      {
        id: "cto",
        title: "Co-founder & CTO",
        icon: <CodeXmlIcon />,
      },
    ],
  },
]
