import * as React from "react"
import { flushSync } from "react-dom"

import { animate } from "@/lib/animate"
import type { Post } from "@/lib/api"
import type { Label } from "@/lib/mark-context"
import type { Selection } from "@/lib/views"

export function useMarking(view: Selection["label"], onSaved: () => void) {
  const [marked, setMarked] = React.useState<Record<string, Post["label"]>>({})
  const [exits, setExits] = React.useState<Record<string, Label>>({})
  const [hidden, setHidden] = React.useState<Record<string, boolean>>({})
  const [error, setError] = React.useState("")

  const labelOf = (post: Post) => (post.id in marked ? marked[post.id] : post.label)
  const exitOf = (post: Post) => exits[post.id]

  const mark = (post: Post, label: Label) => {
    const previous = labelOf(post)
    const next = previous === label ? null : label
    const leaves = view !== "" && (next ?? "none") !== view
    flushSync(() => {
      setError("")
      setExits((all) => ({ ...all, [post.id]: label }))
    })
    animate(() => {
      setMarked((all) => ({ ...all, [post.id]: next }))
      if (leaves) setHidden((all) => ({ ...all, [post.id]: true }))
    })

    fetch(`/api/posts/${post.id}`, { method: "PATCH", body: JSON.stringify({ label: next }) })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        onSaved()
      })
      .catch((reason) => {
        animate(() => {
          setMarked((all) => ({ ...all, [post.id]: previous }))
          setHidden((all) => ({ ...all, [post.id]: false }))
          setError(`Không lưu được: ${reason}`)
        })
      })
  }

  return { mark, labelOf, exitOf, isHidden: (post: Post) => Boolean(hidden[post.id]), error }
}
