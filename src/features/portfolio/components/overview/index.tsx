import { FolderIcon, MapPinIcon } from "lucide-react"

import { USER } from "@/features/portfolio/data/user"

import { Panel, PanelContent } from "../panel"
import { CurrentLocalTimeItem } from "./current-local-time-item"
import { EmailItem } from "./email-item"
import { IntroItem, IntroItemContent, IntroItemIcon } from "./intro-item"
import { JobItem } from "./job-item"

export function Overview() {
  return (
    <Panel>
      <h2 className="sr-only">Overview</h2>

      <PanelContent className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        {USER.jobs.map((job) => (
          <JobItem key={job.experienceId} {...job} />
        ))}

        <IntroItem>
          <IntroItemIcon>
            <FolderIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <span className="sr-only">Working directory: </span>
            {USER.directory}
          </IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <MapPinIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <span className="sr-only">Location: </span>
            {USER.location}
          </IntroItemContent>
        </IntroItem>

        {USER.timeZone && <CurrentLocalTimeItem timeZone={USER.timeZone} />}

        {USER.emailB64 && <EmailItem emailB64={USER.emailB64} />}
      </PanelContent>

      <div className="pointer-events-none absolute inset-y-0 left-1/2 -z-1 w-px -translate-x-2.25 border-r border-dashed border-line max-sm:hidden" />
    </Panel>
  )
}
