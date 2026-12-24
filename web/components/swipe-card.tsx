"use client"

import * as React from "react"

import { PostBody } from "@/components/post-body"
import { Card, CardContent } from "@/components/ui/card"
import type { Post } from "@/lib/api"

const THRESHOLD = 90

type Props = { post: Post; leaving: number; onSwipe: (keep: boolean) => void }

export function SwipeCard({ post, leaving, onSwipe }: Props) {
  const start = React.useRef<number>(null)
  const [drag, setDrag] = React.useState<number>()
  const offset = leaving ? leaving * 500 : (drag ?? 0)
  const reset = () => {
    start.current = null
    setDrag(undefined)
  }

  return (
    <Card
      data-testid="swipe-card"
      onPointerDown={(event) => {
        start.current = event.clientX
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (start.current !== null) setDrag(event.clientX - start.current)
      }}
      onPointerUp={(event) => {
        const distance = start.current === null ? 0 : event.clientX - start.current
        reset()
        if (Math.abs(distance) > THRESHOLD) onSwipe(distance > 0)
      }}
      onPointerCancel={reset}
      className="h-[58svh] touch-pan-y overflow-y-auto text-lg select-none"
      style={{
        transform: `translateX(${offset}px) rotate(${offset / 25}deg)`,
        transition: drag === undefined ? "transform 160ms ease-out" : "none",
      }}
    >
      <CardContent>
        <PostBody post={post} />
      </CardContent>
    </Card>
  )
}
