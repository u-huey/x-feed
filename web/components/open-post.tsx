import { ExternalLinkIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

export function OpenPost({ post, className }: { post: Post; className?: string }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      nativeButton={false}
      className={cn("size-11 md:size-9", className)}
      aria-label={`Mở bài của ${post.author} trên X`}
      render={<a href={post.url} target="_blank" rel="noreferrer" />}
    >
      <ExternalLinkIcon />
    </Button>
  )
}
