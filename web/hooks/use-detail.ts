import * as React from "react"

import type { Post } from "@/lib/api"

export function useDetail() {
  const [post, setPost] = React.useState<Post>()
  const [open, setOpen] = React.useState(false)
  const show = (next: Post) => {
    setPost(next)
    setOpen(true)
  }
  const close = () => setOpen(false)

  return { post, open, show, close }
}
