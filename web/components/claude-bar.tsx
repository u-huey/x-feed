"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { useKept } from "@/hooks/use-kept"
import { claudePrompt } from "@/lib/claude-prompt"

export function ClaudeBar({ version }: { version: number }) {
  const posts = useKept(version)
  const [result, setResult] = React.useState<{ text: string; ok: boolean }>()
  if (!posts.length) return null
  const text = claudePrompt(posts)
  const current = result?.text === text ? result : undefined
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setResult({ text, ok: true }),
      () => setResult({ text, ok: false })
    )

  return (
    <footer className="sticky bottom-3 mx-3 mb-3 flex items-center justify-between gap-3 rounded-xl bg-popover p-2 pl-4 shadow-lg ring-1 ring-foreground/10">
      <span className="text-sm text-muted-foreground">
        {current?.ok === false ? "Không copy được" : `Đã giữ ${posts.length}`}
      </span>
      <Button className="h-11 rounded-full px-5 md:h-9" onClick={copy}>
        {current?.ok ? "Đã copy" : `Copy ${posts.length} bài cho Claude`}
      </Button>
    </footer>
  )
}
