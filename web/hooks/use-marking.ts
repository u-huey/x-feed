import * as React from "react"

import type { Post } from "@/lib/api"

export type Label = Post["label"]

export function useMarking(onSaved: () => void) {
  const [marked, setMarked] = React.useState<Record<string, Label>>({})
  const [error, setError] = React.useState("")

  const labelOf = (post: Post) => (post.id in marked ? marked[post.id] : post.label)

  const mark = (post: Post, label: Label) => {
    const previous = labelOf(post)
    setError("")
    setMarked((all) => ({ ...all, [post.id]: label }))
    return fetch(`/api/posts/${post.id}`, { method: "PATCH", body: JSON.stringify({ label }) })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        onSaved()
      })
      .catch((reason) => {
        setMarked((all) => ({ ...all, [post.id]: previous }))
        setError(`Không lưu được: ${reason}`)
      })
  }

  return { mark, labelOf, error }
}

export type Marking = ReturnType<typeof useMarking>
