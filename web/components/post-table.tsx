"use client"

import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"

import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-text"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Post } from "@/lib/api"
import { formatCount, formatWhen } from "@/lib/format"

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
  column.display({ id: "actions", cell: ({ row }) => <OpenPost post={row.original} /> }),
])

const columnClass: Record<string, string> = {
  posted_at: "hidden w-28 lg:table-cell",
  author: "w-36",
  text: "whitespace-normal",
  likes: "hidden w-16 lg:table-cell",
  actions: "w-12",
}

export function PostTable({ posts }: { posts: Post[] }) {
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
          <TableRow key={row.id}>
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
