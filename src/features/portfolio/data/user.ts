import type { User } from "@/features/portfolio/types/user"

export const USER: User = {
  firstName: "Rishabh",
  lastName: "Prashar",
  displayName: "Rishabh Prashar",
  bio: "building userspace",
  taglines: [
    "building userspace",
    "founding engineer @ asklexy",
    "software engineer",
  ],
  location: "userspace",
  emailB64: "cmlzaGFiaC51bml2QGdtYWlsLmNvbQ==",
  jobTitle: "software engineer, founding engineer at asklexy",
  jobs: [
    {
      title: "founding engineer",
      company: "asklexy",
      experienceId: "asklexy",
    },
  ],
  about: `- i'm a software engineer, and founding engineer at asklexy.
- most of my work is in typescript, node.js, python, django, react, next.js and aws. i'm exploring go and rust.
- i'm interested in backend engineering and distributed systems, systems programming, ai agents and the harnesses that run them, real-time voice ai, developer tooling, and cli and tui applications.
`,
  keywords: ["rishabh prashar", "asklexy", "userspace"],
}
