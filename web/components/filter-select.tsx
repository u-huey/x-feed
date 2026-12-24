"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Props = {
  name: string
  value: string
  items: { value: string; label: string }[]
  onChange: (value: string) => void
}

export function FilterSelect({ name, value, items, onChange }: Props) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(next ?? "")}>
      <SelectTrigger aria-label={name} className="w-full data-[size=default]:h-11 md:w-36 md:data-[size=default]:h-9">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
