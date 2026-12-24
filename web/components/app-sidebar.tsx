"use client"

import { NewspaperIcon } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import type { Author } from "@/lib/api"
import { views, type Selection } from "@/lib/views"

type Props = {
  authors: Author[]
  selection: Selection
  onSelect: (selection: Selection) => void
}

export function AppSidebar({ authors, selection, onSelect }: Props) {
  const { setOpenMobile } = useSidebar()
  const select = (next: Partial<Selection>) => {
    onSelect({ ...selection, news: false, ...next, page: 1 })
    setOpenMobile(false)
  }

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="font-semibold group-data-[collapsible=icon]:hidden">x-feed</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {views.map((view) => (
                <SidebarMenuItem key={view.title}>
                  <SidebarMenuButton
                    tooltip={view.title}
                    isActive={!selection.news && selection.label === view.label && !selection.author}
                    onClick={() => select({ label: view.label, author: "" })}
                  >
                    <view.icon />
                    <span>{view.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Today's News" isActive={selection.news} onClick={() => select({ news: true, author: "" })}>
                  <NewspaperIcon />
                  <span>Today&apos;s News</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Người</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {authors.map(({ author, unseen }) => (
                <SidebarMenuItem key={author}>
                  <SidebarMenuButton isActive={!selection.news && selection.author === author} onClick={() => select({ author, label: unseen > 0 ? "none" : "" })}>
                    <span>{author}</span>
                  </SidebarMenuButton>
                  {unseen > 0 && <SidebarMenuBadge>{unseen}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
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
