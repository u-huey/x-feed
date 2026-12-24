"use client"

import * as React from "react"

import { Pager } from "@/components/pager"
import { PostList } from "@/components/post-list"
import { PostTable } from "@/components/post-table"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useMarking } from "@/hooks/use-marking"
import type { PostPage } from "@/lib/api"
import { MarkContext } from "@/lib/mark-context"
import { postsUrl, views, type Selection } from "@/lib/views"

type Props = {
  selection: Selection
  version: number
  onSaved: () => void
  onPage: (page: number) => void
}

export function PostFeed({ selection, version, onSaved, onPage }: Props) {
  const [now] = React.useState(() => Date.now())
  const { data, error, loading } = useApi<PostPage>(postsUrl(selection, now), version)
  const marking = useMarking(selection.label, onSaved)
  const posts = data?.posts.filter((post) => !marking.isHidden(post)) ?? []
  const emptied = data !== undefined && data.posts.length === 0 && selection.page > 1
  const title = selection.author || views.find((view) => view.label === selection.label)?.title

  React.useEffect(() => {
    if (emptied) onPage(selection.page - 1)
  }, [emptied, onPage, selection.page])

  return (
    <section className="flex min-w-0 animate-in flex-col gap-3 p-3 duration-150 fade-in md:p-4">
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
      {data?.total === 0 && <Message title="Hết bài" detail="Không còn gì ở đây." />}
      {data && data.total > 0 && (
        <MarkContext.Provider value={marking}>
          <div className="md:hidden">
            <PostList posts={posts} />
          </div>
          <div className="hidden md:block">
            <PostTable posts={posts} />
          </div>
          <Pager page={selection.page} pages={Math.ceil(data.total / data.page_size)} onPage={onPage} />
        </MarkContext.Provider>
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
