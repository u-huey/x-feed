import { CheckIcon, InboxIcon, ListIcon, XIcon } from "lucide-react"

export const views = [
  { label: "none", title: "Chưa xem", icon: InboxIcon },
  { label: "keep", title: "Đã giữ", icon: CheckIcon },
  { label: "drop", title: "Đã bỏ", icon: XIcon },
  { label: "", title: "Tất cả", icon: ListIcon },
] as const

export type Selection = { label: (typeof views)[number]["label"]; author: string; page: number }
