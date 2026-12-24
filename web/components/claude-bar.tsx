"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/use-api"
import type { PostPage } from "@/lib/api"
import { claudePrompt } from "@/lib/claude-prompt"

export function ClaudeBar({ version }: { version: number }) {
  const { data } = useApi<PostPage>("/api/posts?label=keep", version)
  const [copied, setCopied] = React.useState<string>()
  if (!data?.total) return null
  const text = claudePrompt(data.posts)
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setCopied(text),
      () => setCopied(undefined)
    )

  return (
    <footer className="sticky bottom-0 flex items-center justify-between gap-3 border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-4">
      <span className="text-sm text-muted-foreground">Đã giữ {data.total}</span>
      <Button className="h-11 rounded-full px-5 md:h-9" onClick={copy}>
        {copied === text ? "Đã copy" : `Copy ${data.posts.length} bài cho Claude`}
      </Button>
    </footer>
  )
}
