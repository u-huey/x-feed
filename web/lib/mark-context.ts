import * as React from "react"

import type { Post } from "@/lib/api"

export type Label = "keep" | "drop"

export const MarkContext = React.createContext<{
  mark: (post: Post, label: Label) => void
  labelOf: (post: Post) => Post["label"]
  exitOf: (post: Post) => Label | undefined
}>({ mark: () => {}, labelOf: (post) => post.label, exitOf: () => undefined })

export function rowTransition(id: string, exit: Label | undefined): React.CSSProperties {
  return { viewTransitionName: `post-${id}`, viewTransitionClass: exit }
}
