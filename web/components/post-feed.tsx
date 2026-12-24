"use client"

import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"

import { Pager } from "@/components/pager"
import { PostDeck } from "@/components/post-deck"
import { PostWall } from "@/components/post-wall"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useMarking } from "@/hooks/use-marking"
import { useIsMobile } from "@/hooks/use-mobile"
import type { Post, PostPage } from "@/lib/api"
import { postsUrl, views, type Selection } from "@/lib/views"

type Props = {
  selection: Selection
  onSaved: () => void
  onPage: (page: number) => void
  onBack: () => void
}

export function PostFeed({ selection, onSaved, onPage, onBack }: Props) {
  const [now] = React.useState(() => Date.now())
  const [reload, setReload] = React.useState(0)
  const { data, error, loading } = useApi<PostPage>(
    postsUrl(selection, now),
    reload
  )
  const marking = useMarking(onSaved)
  const mobile = useIsMobile()
  const unseen = selection.label === "none"
  const deck = mobile && unseen
  const rest = data?.posts.filter((post) => !marking.labelOf(post)) ?? []
  const emptied =
    data !== undefined && data.posts.length === 0 && selection.page > 1
  const title =
    selection.author ||
    views.find((view) => view.label === selection.label)?.title
  const pages = data ? Math.ceil(data.total / data.page_size) : 0
  const droppable = unseen && rest.length > 0
  const refresh = () => setReload((current) => current + 1)
  const restart = () => (selection.page > 1 ? onPage(1) : refresh())
  const [dropped, setDropped] = React.useState<Post[]>([])
  const total =
    data && unseen
      ? data.total - (data.posts.length - rest.length)
      : data?.total

  React.useEffect(() => {
    if (emptied) onPage(selection.page - 1)
  }, [emptied, onPage, selection.page])

  const dropRest = () =>
    Promise.all(rest.map((post) => marking.mark(post, "drop"))).then(
      (saved) => {
        setDropped(rest.filter((_, i) => saved[i]))
        refresh()
      }
    )

  const undoDrop = () =>
    Promise.all(dropped.map((post) => marking.mark(post, null))).then(
      (saved) => {
        setDropped(dropped.filter((_, i) => !saved[i]))
        refresh()
      }
    )

  return (
    <section className="flex min-h-0 min-w-0 flex-1 animate-in flex-col gap-3 p-3 duration-150 fade-in md:p-4">
      <div className="flex min-w-0 items-center gap-1">
        {selection.author && (
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 size-11 md:size-9"
            aria-label="Về danh sách người"
            onClick={onBack}
          >
            <ArrowLeftIcon />
          </Button>
        )}
        <h1 className="min-w-0 text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">
          {title}
          {data && (
            <span className="text-sm font-normal text-subtle-foreground tabular-nums">
              {" "}
              · {total}
            </span>
          )}
        </h1>
      </div>
      {marking.error && (
        <p role="alert" className="text-sm text-destructive">
          {marking.error}
        </p>
      )}
      {loading && <Skeleton className="h-40 w-full" />}
      {error && <Message title="Không đọc được dữ liệu" detail={error} />}
      {data?.total === 0 && (
        <Message title="Hết." detail="Không còn gì ở đây." />
      )}
      {dropped.length > 0 && (
        <Button
          variant="outline"
          className="h-11 self-center bg-card md:h-9"
          onClick={undoDrop}
        >
          Hoàn tác bỏ {dropped.length} bài
        </Button>
      )}
      {data && data.total > 0 && deck && (
        <PostDeck
          posts={data.posts}
          total={data.total}
          marking={marking}
          onReload={restart}
        />
      )}
      {data && data.total > 0 && !deck && (
        <>
          <PostWall posts={data.posts} marking={marking} />
          {(droppable || pages > 1) && (
            <div className="flex flex-wrap items-center justify-center gap-3 border-t pt-3 md:justify-between">
              {droppable && (
                <Button
                  variant="outline"
                  className="h-11 bg-card md:h-9"
                  onClick={dropRest}
                >
                  Bỏ {rest.length} bài chưa chọn
                </Button>
              )}
              {pages > 1 && (
                <div className="md:ml-auto">
                  <Pager page={selection.page} pages={pages} onPage={onPage} />
                </div>
              )}
            </div>
          )}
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
