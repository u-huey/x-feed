"use client"

import * as React from "react"

import { Pager } from "@/components/pager"
import { PostDeck } from "@/components/post-deck"
import { PostWall } from "@/components/post-wall"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useMarking } from "@/hooks/use-marking"
import { useIsMobile } from "@/hooks/use-mobile"
import type { PostPage } from "@/lib/api"
import { postsUrl, views, type Selection } from "@/lib/views"

type Props = {
  selection: Selection
  onSaved: () => void
  onPage: (page: number) => void
}

export function PostFeed({ selection, onSaved, onPage }: Props) {
  const [now] = React.useState(() => Date.now())
  const [reload, setReload] = React.useState(0)
  const { data, error, loading } = useApi<PostPage>(postsUrl(selection, now), reload)
  const marking = useMarking(onSaved)
  const mobile = useIsMobile()
  const unseen = selection.label === "none"
  const deck = mobile && unseen
  const rest = data?.posts.filter((post) => !marking.labelOf(post)) ?? []
  const emptied = data !== undefined && data.posts.length === 0 && selection.page > 1
  const title = selection.author || views.find((view) => view.label === selection.label)?.title
  const refresh = () => setReload((current) => current + 1)

  React.useEffect(() => {
    if (emptied) onPage(selection.page - 1)
  }, [emptied, onPage, selection.page])

  const dropRest = () => Promise.all(rest.map((post) => marking.mark(post, "drop"))).then(refresh)

  return (
    <section className="flex min-w-0 flex-1 animate-in flex-col gap-3 p-3 duration-150 fade-in md:p-4">
      <h1 className="text-lg font-semibold">
        {title}
        {data && <span className="text-muted-foreground"> · {data.total}</span>}
      </h1>
      {marking.error && (
        <p role="alert" className="text-sm text-destructive">
          {marking.error}
        </p>
      )}
      {loading && <Skeleton className="h-40 w-full" />}
      {error && <Message title="Không đọc được dữ liệu" detail={error} />}
      {data?.total === 0 && <Message title="Hết." detail="Không còn gì ở đây." />}
      {data && data.total > 0 && deck && (
        <PostDeck posts={data.posts} total={data.total} marking={marking} onReload={refresh} />
      )}
      {data && data.total > 0 && !deck && (
        <>
          <PostWall posts={data.posts} marking={marking} />
          {unseen && rest.length > 0 && (
            <Button variant="outline" className="h-11 self-center bg-card md:h-9" onClick={dropRest}>
              Bỏ {rest.length} bài chưa chọn
            </Button>
          )}
          <Pager page={selection.page} pages={Math.ceil(data.total / data.page_size)} onPage={onPage} />
        </>
      )}
    </section>
  )
}

function Message({ title, detail }: { title: string; detail: string }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{detail}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
