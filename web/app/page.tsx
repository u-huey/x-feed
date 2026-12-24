import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"

export default function Page() {
  return (
    <main className="flex min-h-svh p-4">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>x-feed</EmptyTitle>
          <EmptyDescription>Chưa có bài nào.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </main>
  )
}
