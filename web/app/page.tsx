"use client"

import * as React from "react"

import { AppSidebar } from "@/components/app-sidebar"
import { PostFeed } from "@/components/post-feed"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { Selection } from "@/lib/views"

export default function Page() {
  const wide = useMediaQuery("(min-width: 1024px)")
  const [open, setOpen] = React.useState<boolean>()
  const [selection, setSelection] = React.useState<Selection>({ label: "none", author: "", page: 1 })

  return (
    <SidebarProvider open={open ?? wide} onOpenChange={setOpen}>
      <AppSidebar selection={selection} onSelect={setSelection} />
      <SidebarInset className="min-w-0">
        <header className="flex items-center border-b p-2">
          <SidebarTrigger className="size-11 md:size-9" />
        </header>
        <PostFeed selection={selection} onPage={(page) => setSelection({ ...selection, page })} />
      </SidebarInset>
    </SidebarProvider>
  )
}
