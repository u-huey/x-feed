"use client"

import * as React from "react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"

import { PostActions } from "@/components/post-actions"
import { PostText } from "@/components/post-text"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"
import { MarkContext, rowTransition } from "@/lib/mark-context"

const features = tableFeatures({})
const column = createColumnHelper<typeof features, Post>()

const columns = column.columns([
  column.accessor("posted_at", { header: "Giờ", cell: ({ row }) => formatWhen(row.original.posted_at) }),
  column.accessor("author", {
    header: "Người",
    cell: ({ row }) => (
      <>
        <span className="block font-medium">{row.original.author}</span>
        <span className="block text-xs text-muted-foreground lg:hidden">{formatWhen(row.original.posted_at)}</span>
      </>
    ),
  }),
  column.accessor("text", { header: "Bài", cell: ({ row }) => <PostText post={row.original} /> }),
  column.accessor("likes", { header: "♥", cell: ({ row }) => formatCount(row.original.likes) }),
  column.display({ id: "actions", cell: ({ row }) => <PostActions post={row.original} /> }),
])

const columnClass: Record<string, string> = {
  posted_at: "hidden w-28 lg:table-cell",
  author: "w-36",
  text: "whitespace-normal",
  likes: "hidden w-16 lg:table-cell",
  actions: "w-32",
}

export function PostTable({ posts }: { posts: Post[] }) {
  const { exitOf } = React.useContext(MarkContext)
  const table = useTable({ features, data: posts, columns, getRowId: (post) => post.id })

  return (
    <Table className="table-fixed">
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <TableHead key={header.id} className={columnClass[header.column.id]}>
                <table.FlexRender header={header} />
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id} style={rowTransition(row.id, exitOf(row.original))}>
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id} className={`align-top ${columnClass[cell.column.id]}`}>
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
