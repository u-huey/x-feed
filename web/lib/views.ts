import { CheckIcon, InboxIcon, ListIcon, XIcon } from "lucide-react"

export const views = [
  { label: "none", title: "Chưa xem", icon: InboxIcon },
  { label: "keep", title: "Đã giữ", icon: CheckIcon },
  { label: "drop", title: "Đã bỏ", icon: XIcon },
  { label: "", title: "Tất cả", icon: ListIcon },
] as const

export const types = [
  { value: "", label: "Mọi loại" },
  { value: "original", label: "Bài gốc" },
  { value: "repost", label: "Đăng lại" },
]

export const ranges = [
  { value: "", label: "Mọi lúc", hours: 0 },
  { value: "24h", label: "24 giờ", hours: 24 },
  { value: "7d", label: "7 ngày", hours: 24 * 7 },
]

export type Selection = {
  label: (typeof views)[number]["label"]
  author: string
  page: number
  q: string
  type: string
  range: string
  news: boolean
  people: boolean
}

export const initialSelection: Selection = {
  label: "none",
  author: "",
  page: 1,
  q: "",
  type: "",
  range: "",
  news: false,
  people: false,
}

export function postsUrl(selection: Selection, now: number) {
  const hours = ranges.find((range) => range.value === selection.range)?.hours
  const query = new URLSearchParams({
    label: selection.label,
    author: selection.author,
    q: selection.q,
    type: selection.type,
    from: hours ? new Date(now - hours * 3_600_000).toISOString() : "",
    page: String(selection.page),
  })
  return `/api/posts?${query}`
}
