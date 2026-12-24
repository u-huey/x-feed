import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-text"
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item"
import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ItemGroup>
      {posts.map((post) => (
        <Item key={post.id} variant="outline">
          <ItemContent className="min-w-0">
            <ItemTitle>
              {post.author}
              <span className="font-normal text-muted-foreground">
                · {formatWhen(post.posted_at)} · ♥ {formatCount(post.likes)}
              </span>
            </ItemTitle>
            <PostText post={post} />
          </ItemContent>
          <ItemActions className="self-start">
            <OpenPost post={post} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}
