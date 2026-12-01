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
  directory: "~/userspace",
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
- i'm building userspace, an open-source home for the things i make:
  - [registry](/components): react components, utilities, config files and [everything else a registry can deliver](/docs/registry). copy the source, own it, change it.
  - [packages](/packages): small libraries, each with its own version.
  - [dev tools](/tools): cli and tui apps, dashboards and debuggers.
  - [lab](/lab): experiments that may turn into any of the above, or not.
  - [writing](/writing) and [docs](/docs): how systems work, and how to use everything here.
`,
  keywords: ["rishabh prashar", "asklexy", "userspace"],
}
