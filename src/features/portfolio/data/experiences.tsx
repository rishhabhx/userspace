import anarock from "@/assets/images/companies/anarock.png"
import asklexy from "@/assets/images/companies/asklexy.png"
import samsung from "@/assets/images/companies/samsung.png"
import { CodeXmlIcon, FlaskConicalIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "asklexy",
    companyName: "asklexy",
    companyLogo: asklexy,
    companyWebsite: "https://www.asklexy.me",
    isCurrentEmployer: true,
    positions: [
      {
        id: "founding-engineer",
        title: "founding engineer",
        icon: <CodeXmlIcon />,
        employmentPeriod: { start: "05.2025" },
        isExpanded: true,
        description: `- building the world's best way to get hired.
- [asklexy](https://www.asklexy.me): an ai career platform. voice mock interviews, coding rounds in real codebases, job discovery with recruiter outreach, resume tools, and a language tutor you can call on the phone.
- [asklexyhire](https://www.asklexyhire.ai): ai screening for recruiters. multi-round interviews from a job description, scored reports, and a silent copilot for live interviews.`,
      },
    ],
  },
  {
    id: "anarock",
    companyName: "anarock",
    companyLogo: anarock,
    companyWebsite: "https://www.anarock.com",
    positions: [
      {
        id: "software-engineering-intern",
        title: "software engineering intern",
        icon: <CodeXmlIcon />,
        employmentType: "internship",
        employmentPeriod: { start: "05.2026", end: "07.2026" },
        isExpanded: true,
        description: `- worked on hq, internal code and workflow automation: from brd to prd to designs to code.
- built a full coding agent in the browser, with chat, code reviews, context compaction and everything else an agent needs.`,
      },
    ],
  },
  {
    id: "samsung",
    companyName: "samsung",
    companyLogo: samsung,
    companyWebsite: "https://www.samsung.com/in",
    positions: [
      {
        id: "research-intern",
        title: "research intern",
        icon: <FlaskConicalIcon />,
        employmentType: "internship",
        employmentPeriod: { start: "07.2025", end: "06.2026" },
        isExpanded: true,
        description: `- optimised audio fingerprinting (dejavu, chromaprint) to 70% detection accuracy on 1,000+ samples, with 60% fewer false positives.
- built an audio matching system that cut query time by 80% with locality-sensitive hashing, on a spectrogram and mfcc pipeline.`,
      },
    ],
  },
]
