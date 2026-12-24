const time = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" })
const day = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" })
const compact = new Intl.NumberFormat("en-US", { notation: "compact" })

export function formatWhen(iso: string) {
  const date = new Date(iso)
  const sameDay = date.toDateString() === new Date().toDateString()
  return sameDay ? time.format(date) : `${day.format(date)} ${time.format(date)}`
}

export function formatCount(count: number) {
  return compact.format(count)
}
