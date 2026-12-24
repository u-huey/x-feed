"use client"

import { Pager } from "@/components/pager"
import { PostList } from "@/components/post-list"
import { PostTable } from "@/components/post-table"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import type { PostPage } from "@/lib/api"
import { views, type Selection } from "@/lib/views"

type Props = { selection: Selection; onPage: (page: number) => void }

export function PostFeed({ selection, onPage }: Props) {
  const query = new URLSearchParams({ label: selection.label, author: selection.author, page: String(selection.page) })
  const { data, error, loading } = useApi<PostPage>(`/api/posts?${query}`)
  const title = selection.author || views.find((view) => view.label === selection.label)?.title

  return (
    <section className="flex min-w-0 flex-col gap-3 p-3 md:p-4">
      <h1 className="text-lg font-semibold">
        {title}
        {data && <span className="text-muted-foreground"> · {data.total}</span>}
      </h1>
      {loading && <Skeleton className="h-40 w-full" />}
      {error && <Message title="Không đọc được dữ liệu" detail={error} />}
      {data?.total === 0 && <Message title="Hết bài" detail="Không còn gì ở đây." />}
      {data && data.total > 0 && (
        <>
          <div className="md:hidden">
            <PostList posts={data.posts} />
          </div>
          <div className="hidden md:block">
            <PostTable posts={data.posts} />
          </div>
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
