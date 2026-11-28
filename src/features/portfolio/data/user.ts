import type { User } from "@/features/portfolio/types/user"

export const USER: User = {
  firstName: "Rishabh",
  lastName: "Prashar",
  displayName: "Rishabh Prashar",
  bio: "slow vim user.",
  taglines: [
    "slow vim user.",
    "Software engineer.",
    "Co-founder and CTO, AskLexy.",
  ],
  location: "userspace",
  emailB64: "cmlzaGFiaC51bml2QGdtYWlsLmNvbQ==",
  jobTitle: "Software engineer, co-founder and CTO of AskLexy",
  jobs: [
    {
      title: "Co-founder & CTO",
      company: "AskLexy",
      experienceId: "asklexy",
    },
  ],
  about: `- I'm a software engineer, and co-founder and CTO of AskLexy.
- Most of my work is in TypeScript, Node.js, Python, Django, React, Next.js and AWS. I'm exploring Go and Rust.
- I'm interested in backend engineering and distributed systems, systems programming, AI agents and the harnesses that run them, real-time voice AI, developer tooling, and CLI and TUI applications.
`,
  keywords: ["rishabh prashar", "asklexy", "userspace"],
}
