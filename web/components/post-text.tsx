"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { animate } from "@/lib/animate"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

export function PostText({ post }: { post: Post }) {
  const [open, setOpen] = React.useState(false)
  const clamp = open ? "" : "line-clamp-3"

  return (
    <Button
      variant="ghost"
      aria-expanded={open}
      onClick={() => {
        if (!window.getSelection()?.toString()) animate(() => setOpen(!open))
      }}
      className="block h-auto w-full min-w-0 p-0 text-left font-normal select-text whitespace-normal hover:bg-transparent"
    >
      <span className={cn("block whitespace-pre-line [overflow-wrap:anywhere]", clamp)}>
        {post.text || "(chỉ có ảnh hoặc video)"}
      </span>
      {post.quoted && (
        <span className={cn("mt-1 block border-l-2 pl-2 text-muted-foreground [overflow-wrap:anywhere]", clamp)}>
          {post.quoted}
        </span>
      )}
      {post.reposted_by && (
        <span className="mt-1 block text-xs text-muted-foreground">↻ {post.reposted_by} đăng lại</span>
      )}
    </Button>
  )
}
