import * as React from "react"

import { PostActions } from "@/components/post-actions"
import { PostText } from "@/components/post-text"
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item"
import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"
import { MarkContext, rowTransition } from "@/lib/mark-context"

export function PostList({ posts }: { posts: Post[] }) {
  const { exitOf } = React.useContext(MarkContext)

  return (
    <ItemGroup>
      {posts.map((post) => (
        <Item key={post.id} variant="outline" style={rowTransition(post.id, exitOf(post))}>
          <ItemContent className="min-w-0">
            <ItemTitle>
              {post.author}
              <span className="font-normal text-muted-foreground">
                · {formatWhen(post.posted_at)} · ♥ {formatCount(post.likes)}
              </span>
            </ItemTitle>
            <PostText post={post} />
          </ItemContent>
          <ItemActions className="basis-full justify-end">
            <PostActions post={post} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}
