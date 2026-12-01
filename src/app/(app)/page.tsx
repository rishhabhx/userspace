import { Fragment } from "react"
import type { Metadata } from "next"
import type { ProfilePage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { SITE_OPEN_GRAPH } from "@/config/site"
import { JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, cn } from "@/lib/utils"
import { About } from "@/features/portfolio/components/about"
import { Achievements } from "@/features/portfolio/components/achievements"
import { Education } from "@/features/portfolio/components/education"
import { Experiences } from "@/features/portfolio/components/experiences"
import { FrameWidthDimension } from "@/features/portfolio/components/frame-width-dimension"
import { GitHubContributions } from "@/features/portfolio/components/github-contributions"
import { OpenSource } from "@/features/portfolio/components/open-source"
import { Overview } from "@/features/portfolio/components/overview"
import { ProfileHeader } from "@/features/portfolio/components/profile-header"
import { Projects } from "@/features/portfolio/components/projects"
import { SectionPanel } from "@/features/portfolio/components/section-panel"
import { SeparatorHeightDimension } from "@/features/portfolio/components/separator-height-dimension"
import { SocialLinks } from "@/features/portfolio/components/social-links"
import { TechStack } from "@/features/portfolio/components/tech-stack"
import { ACHIEVEMENTS } from "@/features/portfolio/data/achievements"
import { EDUCATION } from "@/features/portfolio/data/education"
import { PROJECTS } from "@/features/portfolio/data/projects"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: SITE_OPEN_GRAPH,
}

/** Sections without data are left out together with their separator. */
const SECTIONS_IN_ORDER = [
  { id: "experience", visible: true, content: <Experiences /> },
  { id: "projects", visible: PROJECTS.length > 0, content: <Projects /> },
  { id: "open-source", visible: true, content: <OpenSource /> },
  {
    id: "achievements",
    visible: ACHIEVEMENTS.length > 0,
    content: <Achievements />,
  },
  {
    id: "writing",
    visible: true,
    content: <SectionPanel section="writing" />,
  },
  {
    id: "components",
    visible: true,
    content: <SectionPanel section="components" />,
  },
  {
    id: "packages",
    visible: true,
    content: <SectionPanel section="packages" />,
  },
  { id: "stack", visible: true, content: <TechStack /> },
  { id: "education", visible: EDUCATION.length > 0, content: <Education /> },
]

export default function HomePage() {
  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd()} />

      <div className="[--separator-height:--spacing(8)] **:data-[slot=panel]:scroll-mt-[calc(var(--header-height)+var(--separator-height))]">
        <div className="mx-auto md:max-w-3xl">
          <FrameWidthDimension />
          <ProfileHeader />
          <Separator>
            <SeparatorHeightDimension className="hidden lg:block" height={32} />
          </Separator>

          <Overview />
          <SocialLinks />
          <Separator />

          <About />
          <GitHubContributions />

          {SECTIONS_IN_ORDER.filter((section) => section.visible).map(
            (section) => (
              <Fragment key={section.id}>
                <Separator />
                {section.content}
              </Fragment>
            )
          )}
        </div>
      </div>
    </>
  )
}

function getProfilePageJsonLd(): WithContext<ProfilePage> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": absoluteUrl("/"),
    dateModified: new Date().toISOString(),
    // The Person is defined in the WebSite node, rendered by the root layout.
    mainEntity: { "@id": JSON_LD_ID.person },
  }
}

function Separator({ className, children }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "stripe-divider h-(--separator-height) w-full border-x border-x-line",
        className
      )}
    >
      {children}
    </div>
  )
}
