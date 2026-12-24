"use client"

import * as React from "react"
import { ChevronDownIcon, ChevronUpIcon, NewspaperIcon } from "lucide-react"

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

const TOP_AUTHORS = 5

type Props = {
  authors: Author[]
  selection: Selection
  onSelect: (selection: Selection) => void
}

export function AppSidebar({ authors, selection, onSelect }: Props) {
  const { setOpenMobile } = useSidebar()
  const [expanded, setExpanded] = React.useState(false)
  const hidden = authors.length - TOP_AUTHORS
  const shown = expanded
    ? authors
    : authors.filter(
        ({ author }, i) => i < TOP_AUTHORS || author === selection.author
      )
  const select = (next: Partial<Selection>) => {
    onSelect({ ...selection, news: false, ...next, page: 1 })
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
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Người</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {shown.map(({ author, unseen }) => (
                <SidebarMenuItem key={author}>
                  <SidebarMenuButton
                    isActive={!selection.news && selection.author === author}
                    onClick={() =>
                      select({ author, label: unseen > 0 ? "none" : "" })
                    }
                  >
                    <span>{author}</span>
                  </SidebarMenuButton>
                  {unseen > 0 && <SidebarMenuBadge>{unseen}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
              {hidden > 0 && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    className="text-subtle-foreground"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((current) => !current)}
                  >
                    {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
                    <span>
                      {expanded ? "Thu gọn" : `Xem thêm ${hidden} người`}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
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
