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

import { BRAND } from "@/config/site"
import { BrandMark } from "@/components/brand/mark"
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarItem,
  SidebarProvider,
  SidebarSubmenu,
  SidebarTrigger,
  SidebarWorkspaceSwitcher,
  type Workspace,
} from "@/registry/components/sidebar"

const PROJECTS = ["Web", "API", "Docs"]

const WORKSPACES: Workspace[] = [
  { id: "acme", name: "Acme", description: "Pro" },
  { id: "initech", name: "Initech", description: "Team" },
  { id: "personal", name: "Personal", description: "Hobby" },
]

export default function SidebarDemo() {
  const [page, setPage] = useState("Home")
  const [workspaces, setWorkspaces] = useState(WORKSPACES)
  const [workspace, setWorkspace] = useState("acme")

  const current = workspaces.find((each) => each.id === workspace)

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
    <SidebarProvider className="h-152 w-full max-w-3xl rounded-xl border bg-background">
      <Sidebar label={BRAND.name}>
        <SidebarHeader>
          {/* Our own mark for now; swap in the product's logo. */}
          <SidebarBrand logo={<BrandMark />} name={BRAND.name} />
          <SidebarTrigger />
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
          <SidebarWorkspaceSwitcher
            workspaces={workspaces}
            value={workspace}
            onValueChange={setWorkspace}
            onCreate={() => {
              const count = workspaces.length + 1
              const id = `workspace-${count}`
              setWorkspaces([
                ...workspaces,
                { id, name: `Workspace ${count}`, description: "Hobby" },
              ])
              setWorkspace(id)
            }}
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 px-4 max-md:px-2">
          <SidebarTrigger className="md:hidden" />
          <p className="m-0 truncate text-sm">
            <span className="text-muted-foreground">
              {current?.name} / {PROJECTS.includes(page) ? "Projects / " : ""}
            </span>
            {page}
          </p>
        </header>

        <div className="flex flex-1 flex-col gap-3 px-4 pb-4 max-md:px-2">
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
