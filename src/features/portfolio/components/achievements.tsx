import { AwardIcon, BadgeCheckIcon, FlaskConicalIcon } from "lucide-react"

import { IconTile } from "@/components/ui/icon-tile"
import { CollapsibleList } from "@/components/collapsible-list"
import { ACHIEVEMENTS } from "@/features/portfolio/data/achievements"
import type { Achievement } from "@/features/portfolio/types/achievements"

import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "achievements"

const ICONS: Record<Achievement["kind"], React.ReactElement> = {
  research: <FlaskConicalIcon />,
  award: <AwardIcon />,
  certification: <BadgeCheckIcon />,
}

export function Achievements() {
  if (ACHIEVEMENTS.length === 0) {
    return null
  }

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>Research and achievements</a>
          <PanelTitleSup>({ACHIEVEMENTS.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <CollapsibleList
        items={ACHIEVEMENTS}
        max={4}
        keyExtractor={(item) => item.id}
        renderItem={(item) => (
          <div className="flex items-center">
            <IconTile className="mx-4">{ICONS[item.kind]}</IconTile>
            <div className="flex-1 border-l border-dashed border-line p-4">
              <h3 className="mb-1 leading-snug font-medium text-balance">
                {item.href ? (
                  <a
                    className="link"
                    href={item.href}
                    target="_blank"
                    rel="noopener"
                  >
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </h3>
              <p className="text-sm text-muted-foreground">
                {[item.issuer, item.date].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>
        )}
      />
    </Panel>
  )
}
