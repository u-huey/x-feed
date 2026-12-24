import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = { page: number; pages: number; onPage: (page: number) => void }

export function Pager({ page, pages, onPage }: Props) {
  return (
    <nav aria-label="Phân trang" className="flex items-center justify-center gap-3 md:justify-end">
      <Button variant="outline" size="icon" className="size-11 md:size-9" aria-label="Trang trước" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeftIcon />
      </Button>
      <span className="text-sm text-muted-foreground">
        {page} / {pages}
      </span>
      <Button variant="outline" size="icon" className="size-11 md:size-9" aria-label="Trang sau" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        <ChevronRightIcon />
      </Button>
    </nav>
  )
}
