"use client"

import { useState } from "react"
import {
  ChartLineIcon,
  CreditCardIcon,
  FolderIcon,
  HouseIcon,
  InboxIcon,
  RocketIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarProvider,
  SidebarSubmenu,
  SidebarTrigger,
} from "@/registry/components/sidebar"

const PROJECTS = ["Web", "API", "Docs"]

export default function SidebarDemo() {
  const [page, setPage] = useState("Home")

  const item = (name: string, icon: React.ReactNode, badge?: number) => (
    <SidebarItem
      icon={icon}
      badge={badge}
      active={page === name}
      onClick={() => setPage(name)}
    >
      {name}
    </SidebarItem>
  )

  return (
    <SidebarProvider className="h-144 w-full max-w-3xl rounded-lg border">
      <Sidebar label="Acme">
        <SidebarHeader>
          <div className="flex h-10 items-center gap-2 px-1">
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground font-mono text-xs text-background"
            >
              A
            </span>
            <div className="min-w-0 leading-tight group-data-[state=collapsed]/sidebar:hidden">
              <div className="truncate font-medium">Acme</div>
              <div className="truncate text-xs text-muted-foreground">
                Pro plan
              </div>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup label="Platform">
            {item("Home", <HouseIcon />)}
            {item("Inbox", <InboxIcon />, 3)}
            <SidebarSubmenu
              icon={<FolderIcon />}
              label="Projects"
              defaultOpen
              active={PROJECTS.includes(page)}
            >
              {PROJECTS.map((name) => (
                <SidebarItem
                  key={name}
                  active={page === name}
                  onClick={() => setPage(name)}
                >
                  {name}
                </SidebarItem>
              ))}
            </SidebarSubmenu>
            {item("Deployments", <RocketIcon />)}
            {item("Analytics", <ChartLineIcon />)}
          </SidebarGroup>

          <SidebarGroup label="Workspace">
            {item("Members", <UsersIcon />)}
            {item("Billing", <CreditCardIcon />)}
            {item("Settings", <SettingsIcon />)}
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <div className="flex h-10 items-center gap-2 px-1">
            <span
              aria-hidden
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[0.625rem]"
            >
              AD
            </span>
            <div className="min-w-0 leading-tight group-data-[state=collapsed]/sidebar:hidden">
              <div className="truncate text-sm">Alex Doe</div>
              <div className="truncate text-xs text-muted-foreground">
                alex@example.com
              </div>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
          <SidebarTrigger />
          <span aria-hidden className="h-4 w-px bg-border" />
          <p className="m-0 truncate text-sm">
            <span className="text-muted-foreground">
              {PROJECTS.includes(page) ? "Projects" : "Acme"} /{" "}
            </span>
            {page}
          </p>
          <kbd className="ml-auto hidden rounded border px-1.5 font-mono text-xs text-muted-foreground sm:block">
            ⌘B
          </kbd>
        </header>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="h-20 rounded-lg bg-muted/60" />
            <div className="h-20 rounded-lg bg-muted/60" />
            <div className="h-20 rounded-lg bg-muted/60" />
          </div>
          <div className="min-h-32 flex-1 rounded-lg bg-muted/60" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
