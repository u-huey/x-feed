import * as React from "react"

import { PostByline } from "@/components/post-body"
import { Card } from "@/components/ui/card"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<typeof Card> & {
  post: Post
  picked?: boolean
}

export function PostShell({
  post,
  picked,
  className,
  children,
  ...props
}: Props) {
  return (
    <Card
      className={cn(
        "gap-0 bg-tray py-0",
        picked && "bg-primary/20 ring-primary",
        className
      )}
      {...props}
    >
      <div className="px-4 py-2.5">
        <PostByline post={post} />
      </div>
      <Card
        className={cn("min-h-0 flex-1 gap-0 py-0", picked && "ring-primary")}
      >
        {children}
      </Card>
    </Card>
  )
}
