import { markdownResponse } from "@/lib/markdown-response"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import { USER } from "@/features/portfolio/data/user"

const experience = EXPERIENCES.flatMap((company) =>
  company.positions.map(
    (position) => `- ${position.title}, ${company.companyName}`
  )
)

const stack = Object.entries(
  Object.groupBy(TECH_STACK, (item) => item.categories[0])
).map(
  ([category, items = []]) =>
    `- ${category}: ${items.map((item) => item.title).join(", ")}`
)

const content = [
  `# ${USER.displayName}`,
  USER.about.trim(),
  `## Experience\n\n${experience.join("\n")}`,
  `## Stack\n\n${stack.join("\n")}`,
  ...(SOCIAL_LINKS.length > 0
    ? [
        `## Links\n\n${SOCIAL_LINKS.map((item) => `- [${item.title}](${item.href})`).join("\n")}`,
      ]
    : []),
].join("\n\n")

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return markdownResponse(`${content}\n`)
}
