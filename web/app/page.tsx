"use client"

import * as React from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { ClaudeBar } from "@/components/claude-bar"
import { FilterBar } from "@/components/filter-bar"
import { NewsList } from "@/components/news-list"
import { PostFeed } from "@/components/post-feed"
import { RunStatus } from "@/components/run-status"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useApi } from "@/hooks/use-api"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { Author } from "@/lib/api"
import { initialSelection } from "@/lib/views"

export default function Page() {
  const wide = useMediaQuery("(min-width: 1024px)")
  const [open, setOpen] = React.useState<boolean>()
  const [selection, setSelection] = React.useState(initialSelection)
  const [version, setVersion] = React.useState(0)
  const { data: authors = [] } = useApi<Author[]>("/api/authors", version)
  const saved = React.useCallback(
    () => setVersion((current) => current + 1),
    []
  )
  const goToPage = React.useCallback(
    (page: number) => setSelection((current) => ({ ...current, page })),
    []
  )
  const view = JSON.stringify({ ...selection, page: 0 })

  return (
    <SidebarProvider open={open ?? wide} onOpenChange={setOpen}>
      <AppSidebar
        authors={authors}
        selection={selection}
        onSelect={setSelection}
      />
      <SidebarInset className="min-w-0 [@media(min-height:520px)]:has-data-deck:h-svh">
        <header className="flex items-center gap-2 border-b bg-card p-2">
          <SidebarTrigger className="size-11 md:size-9" />
          <RunStatus />
          <ThemeToggle />
        </header>
        {selection.news ? (
          <NewsList />
        ) : (
          <>
            <FilterBar
              authors={authors.map(({ author }) => author)}
              selection={selection}
              onChange={setSelection}
            />
            <PostFeed
              key={view}
              selection={selection}
              onSaved={saved}
              onPage={goToPage}
            />
            <ClaudeBar version={version} />
          </>
        )}
      </SidebarInset>
    </SidebarProvider>
  )
}
