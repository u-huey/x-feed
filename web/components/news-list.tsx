"use client"

import { ExternalLinkIcon } from "lucide-react"

import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { useNow } from "@/hooks/use-now"
import type { NewsItem } from "@/lib/api"
import { newsUrl } from "@/lib/news"

export function NewsList() {
  const now = useNow(60_000)
  const { data, error, loading } = useApi<NewsItem[]>("/api/news", now)

  return (
    <section className="flex min-w-0 animate-in flex-col gap-3 p-3 duration-150 fade-in md:p-4">
      <h1 className="text-xl font-semibold tracking-tight">Today&apos;s News</h1>
      {loading && <Skeleton className="h-40 w-full" />}
      {(error || data?.length === 0) && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{error ? "Không đọc được dữ liệu" : "Chưa có tin"}</EmptyTitle>
            <EmptyDescription>{error ?? "Lần lấy sau sẽ có."}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <ItemGroup>
        {data?.map((news) => (
          <Item key={news.id} variant="outline" render={<a href={newsUrl(news.id)} target="_blank" rel="noreferrer" />}>
            <ItemContent className="min-w-0">
              <ItemTitle className="line-clamp-none [overflow-wrap:anywhere]">{news.title}</ItemTitle>
              <ItemDescription>{news.meta}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ExternalLinkIcon className="size-4" />
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </section>
  )
}
