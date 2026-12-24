import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"
import { cn } from "@/lib/utils"

export function PostByline({ post }: { post: Post }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col leading-tight">
      {post.reposted_by && (
        <span className="truncate text-xs text-subtle-foreground">
          ↻ {post.reposted_by} đăng lại
        </span>
      )}
      <span className="truncate text-sm font-semibold text-foreground">
        {post.author}
      </span>
      <span className="truncate text-xs text-subtle-foreground tabular-nums">
        {formatWhen(post.posted_at)} · ♥ {formatCount(post.likes)}
      </span>
    </span>
  )
}

export function PostText({
  post,
  clamp,
  children,
}: {
  post: Post
  clamp?: boolean
  children?: React.ReactNode
}) {
  return (
    <span className="flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]">
      <span
        className={cn(
          "leading-relaxed whitespace-pre-line",
          clamp && "line-clamp-8"
        )}
      >
        {children ?? (post.text || "(chỉ có ảnh hoặc video)")}
      </span>
      {post.quoted && (
        <span
          className={cn(
            "rounded-md border p-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground",
            clamp && "line-clamp-4"
          )}
        >
          {post.quoted}
        </span>
      )}
    </span>
  )
}
