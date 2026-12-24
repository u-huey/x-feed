"use client"

import * as React from "react"

import { PostByline, PostText } from "@/components/post-body"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Post } from "@/lib/api"

export const SWIPE_OUT_MS = 160
const SWIPE_THRESHOLD_PX = 90
const EXIT_DISTANCE_PX = 500
const PX_PER_TILT_DEGREE = 25
const TAP_SLOP_PX = 8

type Props = {
  post: Post
  leaving: number
  onSwipe: (keep: boolean) => void
  onOpen: () => void
}

export function SwipeCard({ post, leaving, onSwipe, onOpen }: Props) {
  const start = React.useRef<{ pointer: number; x: number }>(null)
  const [drag, setDrag] = React.useState<number>()
  const offset = leaving ? leaving * EXIT_DISTANCE_PX : (drag ?? 0)
  const reset = () => {
    start.current = null
    setDrag(undefined)
  }

  return (
    <Card
      data-testid="swipe-card"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        if ((event.target as Element).closest("button")) return
        start.current = { pointer: event.pointerId, x: event.clientX }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (start.current?.pointer === event.pointerId)
          setDrag(event.clientX - start.current.x)
      }}
      onPointerUp={(event) => {
        if (start.current?.pointer !== event.pointerId) return
        const distance = event.clientX - start.current.x
        reset()
        if (Math.abs(distance) > SWIPE_THRESHOLD_PX) onSwipe(distance > 0)
        else if (Math.abs(distance) < TAP_SLOP_PX) onOpen()
      }}
      onPointerCancel={reset}
      className="min-h-40 flex-1 touch-pan-y gap-0 pb-2 text-lg select-none"
      style={{
        transform: `translateX(${offset}px) rotate(${offset / PX_PER_TILT_DEGREE}deg)`,
        transition:
          drag === undefined ? `transform ${SWIPE_OUT_MS}ms ease-out` : "none",
      }}
    >
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden [mask-image:linear-gradient(to_bottom,black_85%,transparent)]">
        <PostByline post={post} />
        <PostText post={post} />
      </CardContent>
      <Button variant="ghost" className="mx-2 h-11" onClick={onOpen}>
        Đọc hết
      </Button>
    </Card>
  )
}
