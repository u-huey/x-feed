import * as React from "react"

import { PostByline } from "@/components/post-body"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<typeof Card> & {
  post: Post
  picked?: boolean
  face?: boolean
  actions?: React.ReactNode
}

export function PostShell({
  post,
  picked,
  face,
  actions,
  className,
  children,
  ...props
}: Props) {
  return (
    <Card
      className={cn(
        "gap-0 bg-tray py-0",
        picked && "bg-primary/5 ring-primary",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex min-h-14 items-center gap-3 py-2 pl-4",
          actions ? "pr-2" : "pr-4"
        )}
      >
        {face && (
          <Avatar size="lg" aria-hidden>
            <AvatarFallback className="bg-primary/15 font-semibold text-primary uppercase">
              {post.author.slice(0, 1)}
            </AvatarFallback>
          </Avatar>
        )}
        <PostByline post={post} />
        {actions && (
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        )}
      </div>
      <Card
        className={cn("min-h-0 flex-1 gap-0 py-0", picked && "ring-primary")}
      >
        {children}
      </Card>
    </Card>
  )
}
