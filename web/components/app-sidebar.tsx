"use client"

import { NewspaperIcon, UsersIcon } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { views, type Selection } from "@/lib/views"

type Props = {
  selection: Selection
  onSelect: (selection: Selection) => void
}

export function AppSidebar({ selection, onSelect }: Props) {
  const { setOpenMobile } = useSidebar()
  const select = (next: Partial<Selection>) => {
    onSelect({ ...selection, news: false, people: false, ...next, page: 1 })
    setOpenMobile(false)
  }

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="font-semibold group-data-[collapsible=icon]:hidden">
        x-feed
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {views.map((view) => (
                <SidebarMenuItem key={view.title}>
                  <SidebarMenuButton
                    tooltip={view.title}
                    isActive={
                      !selection.news &&
                      !selection.people &&
                      selection.label === view.label &&
                      !selection.author
                    }
                    onClick={() => select({ label: view.label, author: "" })}
                  >
                    <view.icon />
                    <span>{view.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Người"
                  isActive={
                    selection.people ||
                    (!selection.news && selection.author !== "")
                  }
                  onClick={() => select({ people: true, author: "" })}
                >
                  <UsersIcon />
                  <span>Người</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Today's News"
                  isActive={selection.news}
                  onClick={() => select({ news: true, author: "" })}
                >
                  <NewspaperIcon />
                  <span>Today&apos;s News</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <ThemeToggle />
      </SidebarFooter>
    </Sidebar>
  )
}
