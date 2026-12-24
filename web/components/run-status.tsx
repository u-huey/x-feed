"use client"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useApi } from "@/hooks/use-api"
import { useNow } from "@/hooks/use-now"
import type { Run } from "@/lib/api"
import { formatWhen } from "@/lib/format"
import { cn } from "@/lib/utils"

const STALE_AFTER = 7 * 3_600_000

function describe(run: Run | null, now: number) {
  if (!run) return { broken: true, summary: "Chưa lấy lần nào", detail: "Máy lấy bài chưa gửi gì lên." }
  const when = formatWhen(run.ran_at)
  if (now - Date.parse(run.ran_at) > STALE_AFTER) {
    return { broken: true, summary: `Ngừng lấy từ ${when}`, detail: "Quá 7 tiếng máy lấy bài không gửi gì lên. Kiểm tra máy lấy bài." }
  }
  const summary = `Lấy lúc ${when} · ${run.post_count} bài`
  return { broken: Boolean(run.error), summary, detail: run.error || "Không có lỗi." }
}

export function RunStatus() {
  const now = useNow(60_000)
  const { data, error } = useApi<Run | null>("/api/runs/latest", now)
  if (data === undefined && !error) return null
  const status = error ? { broken: true, summary: "Không đọc được trạng thái", detail: error } : describe(data ?? null, now)

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" className="ml-auto h-11 min-w-0 shrink md:h-9" />}>
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", status.broken ? "bg-destructive" : "bg-primary")} />
        <span className={cn("min-w-0 truncate", status.broken ? "text-destructive" : "text-muted-foreground")}>{status.summary}</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-80 overflow-y-auto whitespace-pre-line [overflow-wrap:anywhere]">
        {status.detail}
      </PopoverContent>
    </Popover>
  )
}
