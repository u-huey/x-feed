"use client"

import { CheckIcon, PlusIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-body"
import { PostDetail } from "@/components/post-detail"
import { PostShell } from "@/components/post-shell"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import { useDetail } from "@/hooks/use-detail"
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
  const detail = useDetail()

  return (
    <>
      <ul className="columns-1 gap-3 md:columns-2 xl:columns-3">
        {posts.map((post) => {
          const label = marking.labelOf(post)
          const picked = label === "keep"
          return (
            <li key={post.id} className="mb-3 break-inside-avoid">
              <PostShell
                post={post}
                picked={picked}
                actions={
                  <>
                    <OpenPost post={post} />
                    <Button
                      variant={picked ? "default" : "outline"}
                      className="h-11 md:h-9"
                      aria-pressed={picked}
                      aria-label={`Giữ bài của ${post.author}`}
                      onClick={() => marking.mark(post, picked ? null : "keep")}
                    >
                      {picked ? <CheckIcon /> : <PlusIcon />}
                      {picked ? "Đã giữ" : "Giữ"}
                    </Button>
                  </>
                }
                className={cn(
                  "*:data-[slot=card]:transition-colors *:data-[slot=card]:hover:bg-card-hover",
                  label === "drop" && "opacity-50"
                )}
              >
                <CardContent className="px-0">
                  <Button
                    variant="ghost"
                    aria-label={`Đọc bài của ${post.author}`}
                    aria-describedby={`post-${post.id}`}
                    onClick={() => {
                      if (!window.getSelection()?.toString()) detail.show(post)
                    }}
                    className="block h-auto w-full rounded-none p-4 text-left text-base font-normal whitespace-normal select-text hover:bg-transparent dark:hover:bg-transparent"
                  >
                    <span
                      id={`post-${post.id}`}
                      className="flex flex-col gap-2"
                    >
                      <PostText post={post} clamp />
                      {label === "drop" && (
                        <span className="sr-only">đã bỏ</span>
                      )}
                    </span>
                  </Button>
                </CardContent>
              </PostShell>
            </li>
          )
        })}
      </ul>
      <PostDetail
        post={detail.post}
        label={detail.post ? marking.labelOf(detail.post) : null}
        open={detail.open}
        onClose={detail.close}
        onDecide={(post, label) => {
          marking.mark(post, label)
          detail.close()
        }}
      />
    </>
  )
}
