"use client"

import * as React from "react"
import { CheckIcon, Undo2Icon, XIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-body"
import { PostDetail } from "@/components/post-detail"
import { PostShell } from "@/components/post-shell"
import { SWIPE_OUT_MS, SwipeCard } from "@/components/swipe-card"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useDetail } from "@/hooks/use-detail"
import type { Marking } from "@/hooks/use-marking"
import type { Post } from "@/lib/api"

type Props = {
  posts: Post[]
  total: number
  marking: Marking
  onReload: () => void
}

export function PostDeck({ posts, total, marking, onReload }: Props) {
  const [history, setHistory] = React.useState<Post[]>([])
  const [leaving, setLeaving] = React.useState(0)
  const [current, setCurrent] = React.useState<string>()
  const detail = useDetail()
  const [refocus, setRefocus] = React.useState(false)
  const queue = posts.filter((post) => !marking.labelOf(post))
  const post = queue.find((item) => item.id === current) ?? queue[0]
  const next = queue.find((item) => item.id !== post?.id)
  const left = total - (posts.length - queue.length)
  const drained = !post && left > 0 && !marking.saving
  const reload = React.useEffectEvent(onReload)

  React.useEffect(() => {
    if (drained) reload()
  }, [drained])

  const decide = (keep: boolean, fromDetail = false) => {
    if (!post || leaving) return
    setRefocus(fromDetail)
    setLeaving(keep ? 1 : -1)
    setTimeout(() => {
      setLeaving(0)
      setCurrent(next?.id)
      setHistory((all) => [...all, post])
      marking.mark(post, keep ? "keep" : "drop").then((saved) => {
        if (!saved) setHistory((all) => all.filter((item) => item !== post))
      })
    }, SWIPE_OUT_MS)
  }

  const undo = () => {
    const last = history.at(-1)
    if (!last) return
    setHistory((all) => all.slice(0, -1))
    setCurrent(last.id)
    marking.mark(last, null).then((saved) => {
      if (saved) onReload()
      else setHistory((all) => [...all, last])
    })
  }

  return (
    <div
      data-deck
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-clip"
    >
      <div aria-live="polite" className="relative flex min-h-0 flex-1 flex-col">
        {post && next && (
          <div aria-hidden inert className="absolute inset-0 flex scale-95">
            <PostShell post={next} face className="min-h-0 flex-1">
              <CardContent className="mt-4 min-h-0 overflow-hidden text-lg">
                <PostText post={next} />
              </CardContent>
            </PostShell>
          </div>
        )}
        {post && (
          <SwipeCard
            key={post.id}
            post={post}
            leaving={leaving}
            onSwipe={(keep) => decide(keep)}
            onOpen={() => {
              if (!leaving) detail.show(post)
            }}
            autoFocus={refocus}
          />
        )}
        {!post && left > 0 && <Skeleton className="flex-1" />}
        {!post && left <= 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Hết.</EmptyTitle>
              <EmptyDescription>
                Không còn bài chưa xem. Đóng lại đi.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
      <div className="flex items-center justify-center gap-6">
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label="Hoàn tác"
          disabled={!history.length}
          onClick={undo}
        >
          <Undo2Icon />
        </Button>
        {post && (
          <>
            <Button
              variant="outline"
              className="size-16 rounded-full bg-card"
              aria-label={`Bỏ bài của ${post.author}`}
              onClick={() => decide(false)}
            >
              <XIcon className="size-6" />
            </Button>
            <Button
              className="size-16 rounded-full"
              aria-label={`Giữ bài của ${post.author}`}
              onClick={() => decide(true)}
            >
              <CheckIcon className="size-6" />
            </Button>
            <OpenPost post={post} />
          </>
        )}
      </div>
      <PostDetail
        post={detail.post}
        label={null}
        open={detail.open}
        onClose={detail.close}
        onDecide={(target, label) => {
          detail.close()
          if (target.id === post?.id) decide(label === "keep", true)
        }}
      />
    </div>
  )
}
