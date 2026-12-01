import { CodeXmlIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "asklexy",
    companyName: "asklexy",
    isCurrentEmployer: true,
    positions: [
      {
        id: "founding-engineer",
        title: "founding engineer",
        icon: <CodeXmlIcon />,
      },
    ],
  },
]
