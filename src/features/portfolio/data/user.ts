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
  location: "delhi, india",
  timeZone: "Asia/Kolkata",
  emailB64: "cmlzaGFiaC51bml2QGdtYWlsLmNvbQ==",
  jobTitle: "software engineer, founding engineer at asklexy",
  jobs: [
    {
      title: "founding engineer",
      company: "asklexy",
      experienceId: "asklexy",
    },
  ],
  about: `- i'm a 21-year-old undergrad and a founding engineer @ asklexy.
- i like building tools and designing systems. most of that goes into component registries, packages and dev tools.
- i'm building userspace, an open-source home for the things i make: components you copy into your project and own, packages you install, and tools that live in your terminal. it's named after the part of a computer where your own programs run. it's early: one component is out so far.
`,
  keywords: ["rishabh prashar", "asklexy", "userspace"],
}
