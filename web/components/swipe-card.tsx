"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { PostText } from "@/components/post-body"
import { PostShell } from "@/components/post-shell"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

export const SWIPE_OUT_MS = 250
const SWIPE_THRESHOLD_PX = 90
const EXIT_DISTANCE_PX = 500
const PX_PER_TILT_DEGREE = 25
const TAP_SLOP_PX = 8

type Props = {
  post: Post
  leaving: number
  onSwipe: (keep: boolean) => void
  onOpen: () => void
  autoFocus: boolean
}

export function SwipeCard({
  post,
  leaving,
  onSwipe,
  onOpen,
  autoFocus,
}: Props) {
  const start = React.useRef<{
    pointer: number
    x: number
    y: number
    moved: boolean
  }>(null)
  const tapped = React.useRef(false)
  const [clipped, setClipped] = React.useState(false)
  const measure = React.useCallback((node: HTMLDivElement) => {
    const observer = new ResizeObserver(() =>
      setClipped(node.scrollHeight > node.clientHeight)
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const [drag, setDrag] = React.useState<number>()
  const offset = leaving ? leaving * EXIT_DISTANCE_PX : (drag ?? 0)
  const reset = () => {
    start.current = null
    setDrag(undefined)
  }

  return (
    <PostShell
      post={post}
      face
      data-testid="swipe-card"
      onClick={() => {
        if (tapped.current) onOpen()
        tapped.current = false
      }}
      onPointerDown={(event) => {
        tapped.current = false
        if (!event.isPrimary || event.button !== 0) return
        if ((event.target as Element).closest("button")) return
        start.current = {
          pointer: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          moved: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const from = start.current
        if (from?.pointer !== event.pointerId) return
        const x = event.clientX - from.x
        if (Math.hypot(x, event.clientY - from.y) > TAP_SLOP_PX)
          from.moved = true
        setDrag(x)
      }}
      onPointerUp={(event) => {
        const from = start.current
        if (from?.pointer !== event.pointerId) return
        const distance = event.clientX - from.x
        reset()
        if (Math.abs(distance) > SWIPE_THRESHOLD_PX) onSwipe(distance > 0)
        else tapped.current = !from.moved
      }}
      onPointerCancel={reset}
      className="relative min-h-40 flex-1 touch-pan-y text-lg shadow-lg select-none"
      style={{
        transform: `translateX(${offset}px) rotate(${offset / PX_PER_TILT_DEGREE}deg)`,
        transition:
          drag === undefined ? `transform ${SWIPE_OUT_MS}ms ease-out` : "none",
      }}
    >
      <SwipeHint keep strength={offset / SWIPE_THRESHOLD_PX} />
      <SwipeHint strength={-offset / SWIPE_THRESHOLD_PX} />
      <CardContent
        ref={measure}
        className={cn(
          "mt-4 flex min-h-0 flex-1 flex-col gap-3 overflow-hidden text-lg",
          clipped &&
            "[mask-image:linear-gradient(to_bottom,black_85%,transparent)]"
        )}
      >
        <PostText post={post} />
      </CardContent>
      <Button
        variant="ghost"
        className="mx-2 mb-2 h-11"
        autoFocus={autoFocus}
        onClick={onOpen}
      >
        Đọc hết
      </Button>
    </PostShell>
  )
}

function SwipeHint({ keep, strength }: { keep?: boolean; strength: number }) {
  const Icon = keep ? CheckIcon : XIcon
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-card/85 text-xl font-semibold",
        keep ? "text-primary" : "text-destructive"
      )}
      style={{ opacity: Math.min(1, Math.max(0, strength)) }}
    >
      <span
        className={cn(
          "flex size-24 items-center justify-center rounded-full",
          keep ? "bg-primary/15" : "bg-destructive/15"
        )}
      >
        <Icon className="size-12" />
      </span>
      {keep ? "Giữ" : "Bỏ"}
    </div>
  )
}
