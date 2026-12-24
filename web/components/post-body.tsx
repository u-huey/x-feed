import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"

export function PostBody({ post }: { post: Post }) {
  return (
    <span className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
      <span className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{post.author}</span> · {formatWhen(post.posted_at)} · ♥{" "}
        {formatCount(post.likes)}
      </span>
      <span className="whitespace-pre-line">{post.text || "(chỉ có ảnh hoặc video)"}</span>
      {post.quoted && <span className="border-l-2 pl-3 text-sm text-muted-foreground">{post.quoted}</span>}
      {post.reposted_by && <span className="text-sm text-muted-foreground">↻ {post.reposted_by} đăng lại</span>}
    </span>
  )
}
