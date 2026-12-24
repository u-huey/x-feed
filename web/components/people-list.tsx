"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Item, ItemActions, ItemContent, ItemTitle } from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import type { Author } from "@/lib/api"

type Props = {
  authors: Author[]
  loading: boolean
  error?: string | null
  onPick: (author: Author) => void
}

export function PeopleList({ authors, loading, error, onPick }: Props) {
  const [text, setText] = React.useState("")
  const query = text.trim().toLowerCase()
  const found = authors.filter(({ author }) =>
    author.toLowerCase().includes(query)
  )

  return (
    <section className="flex min-w-0 animate-in flex-col gap-3 p-3 duration-150 fade-in md:p-4">
      <h1 className="text-xl font-semibold tracking-tight">
        Người{!loading && !error && ` · ${authors.length}`}
      </h1>
      <Input
        type="search"
        aria-label="Tìm người"
        placeholder="Tìm người..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 md:h-9 md:max-w-xs"
      />
      {loading && <Skeleton className="h-40 w-full" />}
      {!loading && (error || found.length === 0) && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              {error ? "Không đọc được dữ liệu" : "Không có ai"}
            </EmptyTitle>
            <EmptyDescription>{error ?? "Thử tên khác."}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {found.map((person) => (
          <Item
            key={person.author}
            variant="outline"
            size="sm"
            className="h-auto min-h-12 flex-nowrap text-left"
            render={<Button variant="outline" onClick={() => onPick(person)} />}
          >
            <ItemContent className="min-w-0">
              <ItemTitle className="max-w-full truncate">
                {person.author}
              </ItemTitle>
            </ItemContent>
            {person.unseen > 0 && (
              <ItemActions className="text-muted-foreground tabular-nums">
                {person.unseen}
              </ItemActions>
            )}
          </Item>
        ))}
      </div>
    </section>
  )
}
