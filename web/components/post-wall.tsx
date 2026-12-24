"use client"

import { CheckIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostBody } from "@/components/post-body"
import { Button } from "@/components/ui/button"
import type { Marking } from "@/hooks/use-marking"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

export function PostWall({
  posts,
  marking,
}: {
  posts: Post[]
  marking: Marking
}) {
  return (
    <ul className="columns-1 gap-3 md:columns-2 xl:columns-3">
      {posts.map((post) => {
        const label = marking.labelOf(post)
        const picked = label === "keep"
        return (
          <li key={post.id} className="relative mb-3 break-inside-avoid">
            <Button
              variant="outline"
              aria-pressed={picked}
              aria-label={`Giữ bài của ${post.author}`}
              aria-describedby={`post-${post.id}`}
              onClick={() => {
                if (!window.getSelection()?.toString())
                  marking.mark(post, picked ? null : "keep")
              }}
              className={cn(
                "block h-auto w-full rounded-xl bg-card p-4 pb-11 text-left text-base font-normal whitespace-normal select-text",
                picked &&
                  "border-primary bg-primary/10 hover:bg-primary/15 dark:border-primary dark:bg-primary/15",
                label === "drop" && "opacity-50"
              )}
            >
              <span id={`post-${post.id}`}>
                <PostBody post={post} />
                {label === "drop" && <span className="sr-only">đã bỏ</span>}
              </span>
            </Button>
            {picked && (
              <CheckIcon
                aria-hidden
                className="pointer-events-none absolute bottom-3 left-4 size-5 text-primary"
              />
            )}
            <OpenPost post={post} className="absolute right-1 bottom-1" />
          </li>
        )
      })}
    </ul>
  )
}
