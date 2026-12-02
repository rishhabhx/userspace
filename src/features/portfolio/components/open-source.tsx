import { GitMergeIcon, GitPullRequestIcon } from "lucide-react"

import { IconTile } from "@/components/ui/icon-tile"
import { Tag } from "@/components/ui/tag"
import { CollapsibleList } from "@/components/collapsible-list"
import {
  CONTRIBUTIONS,
  ON_THE_RADAR,
} from "@/features/portfolio/data/open-source"

import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "open-source"

export function OpenSource() {
  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>Open source</a>
          {CONTRIBUTIONS.length > 0 && (
            <PanelTitleSup>({CONTRIBUTIONS.length})</PanelTitleSup>
          )}
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      {CONTRIBUTIONS.length > 0 ? (
        <CollapsibleList
          items={CONTRIBUTIONS}
          max={4}
          keyExtractor={(item) => item.href}
          renderItem={(item) => (
            <a
              className="flex items-center hover:bg-accent-muted"
              href={item.href}
              target="_blank"
              rel="noopener"
            >
              <IconTile className="mx-4">
                {item.state === "merged" ? (
                  <GitMergeIcon />
                ) : (
                  <GitPullRequestIcon />
                )}
              </IconTile>
              <div className="flex-1 border-l border-dashed border-line p-4">
                <h3 className="mb-1 leading-snug font-medium text-balance">
                  {item.title}
                </h3>
                <p className="font-mono text-sm text-muted-foreground">
                  {item.repo}
                  <span aria-hidden> · </span>
                  <span className="sr-only">, </span>
                  {item.state}
                </p>
              </div>
            </a>
          )}
        />
      ) : (
        <p className="screen-line-bottom p-4 font-mono text-sm text-muted-foreground">
          No contributions to list yet.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
        <h3 className="text-sm text-muted-foreground">
          Projects I want to contribute to
        </h3>
        <ul className="flex flex-wrap gap-1.5">
          {ON_THE_RADAR.map((name) => (
            <li key={name} className="flex">
              <Tag>{name}</Tag>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
