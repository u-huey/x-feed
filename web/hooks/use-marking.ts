import * as React from "react"

import type { Post } from "@/lib/api"

export type Label = Post["label"]

export function useMarking(onSaved: () => void) {
  const [marked, setMarked] = React.useState<Record<string, Label>>({})
  const [error, setError] = React.useState("")
  const [saving, setSaving] = React.useState(0)
  const queues = React.useRef(new Map<string, Promise<boolean>>())
  const confirmed = React.useRef(new Map<string, Label>())

  const labelOf = (post: Post) =>
    post.id in marked ? marked[post.id] : post.label

  const mark = (post: Post, label: Label) => {
    const { id } = post
    if (!queues.current.has(id)) confirmed.current.set(id, labelOf(post))
    setError("")
    setSaving((count) => count + 1)
    setMarked((all) => ({ ...all, [id]: label }))
    const request: Promise<boolean> = (
      queues.current.get(id) ?? Promise.resolve(true)
    )
      .then(() =>
        fetch(`/api/posts/${id}`, {
          method: "PATCH",
          body: JSON.stringify({ label }),
        })
      )
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        confirmed.current.set(id, label)
        onSaved()
        return true
      })
      .catch((reason) => {
        if (queues.current.get(id) === request) {
          const saved = confirmed.current.get(id) ?? null
          setMarked((all) => ({ ...all, [id]: saved }))
        }
        setError(`Không lưu được: ${reason}`)
        return false
      })
      .finally(() => {
        if (queues.current.get(id) === request) queues.current.delete(id)
        setSaving((count) => count - 1)
      })
    queues.current.set(id, request)
    return request
  }

  return { mark, labelOf, error, saving: saving > 0 }
}

export type Marking = ReturnType<typeof useMarking>
