"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { Button } from "@/components/ui/button"
import type { Post } from "@/lib/api"
import { MarkContext, type Label } from "@/lib/mark-context"

const actions = [
  { label: "keep", title: "Giữ", icon: CheckIcon },
  { label: "drop", title: "Bỏ", icon: XIcon },
] satisfies { label: Label; title: string; icon: typeof CheckIcon }[]

export function PostActions({ post }: { post: Post }) {
  const { mark, labelOf } = React.useContext(MarkContext)

  return (
    <div className="flex gap-1">
      {actions.map((action) => (
        <Button
          key={action.label}
          variant={labelOf(post) === action.label ? "default" : "ghost"}
          size="icon"
          className="size-11 md:size-9"
          aria-label={`${action.title} bài của ${post.author}`}
          aria-pressed={labelOf(post) === action.label}
          onClick={() => mark(post, action.label)}
        >
          <action.icon />
        </Button>
      ))}
      <OpenPost post={post} />
    </div>
  )
}
