import { ExternalLinkIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Post } from "@/lib/api"

export function OpenPost({ post }: { post: Post }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      nativeButton={false}
      className="size-11 md:size-9"
      aria-label={`Mở bài của ${post.author} trên X`}
      render={<a href={post.url} target="_blank" rel="noreferrer" />}
    >
      <ExternalLinkIcon />
    </Button>
  )
}
