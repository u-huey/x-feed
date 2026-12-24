import * as React from "react"

import type { Post, PostPage } from "@/lib/api"

async function fetchPage(page: number, signal: AbortSignal) {
  const response = await fetch(`/api/posts?label=keep&page=${page}`, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json() as Promise<PostPage>
}

async function fetchKept(signal: AbortSignal) {
  const first = await fetchPage(1, signal)
  const pages = Math.ceil(first.total / first.page_size)
  const others = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      fetchPage(i + 2, signal)
    )
  )
  return [first, ...others].flatMap((page) => page.posts)
}

export function useKept(version: number) {
  const [posts, setPosts] = React.useState<Post[]>([])

  React.useEffect(() => {
    const controller = new AbortController()
    fetchKept(controller.signal)
      .then(setPosts)
      .catch(() => {
        if (!controller.signal.aborted) setPosts([])
      })
    return () => controller.abort()
  }, [version])

  return posts
}
