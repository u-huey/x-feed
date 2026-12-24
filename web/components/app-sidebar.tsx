"use client"

import {
  Sidebar,
  SidebarContent,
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
import { useApi } from "@/hooks/use-api"
import type { Author } from "@/lib/api"
import { views, type Selection } from "@/lib/views"

type Props = { selection: Selection; onSelect: (selection: Selection) => void }

export function AppSidebar({ selection, onSelect }: Props) {
  const { data: authors } = useApi<Author[]>("/api/authors")
  const { setOpenMobile } = useSidebar()
  const select = (next: Partial<Selection>) => {
    onSelect({ ...selection, ...next, page: 1 })
    setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="font-semibold group-data-[collapsible=icon]:hidden">x-feed</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {views.map((view) => (
                <SidebarMenuItem key={view.title}>
                  <SidebarMenuButton
                    tooltip={view.title}
                    isActive={selection.label === view.label && !selection.author}
                    onClick={() => select({ label: view.label, author: "" })}
                  >
                    <view.icon />
                    <span>{view.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Người</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {authors?.map(({ author, unseen }) => (
                <SidebarMenuItem key={author}>
                  <SidebarMenuButton isActive={selection.author === author} onClick={() => select({ author, label: unseen > 0 ? "none" : "" })}>
                    <span>{author}</span>
                  </SidebarMenuButton>
                  {unseen > 0 && <SidebarMenuBadge>{unseen}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
