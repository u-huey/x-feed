"use client"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

type Props = {
  name: string
  value: string
  items: { value: string; label: string }[]
  onChange: (value: string) => void
}

export function PhoneSelect({ name, value, items, onChange }: Props) {
  return (
    <NativeSelect
      aria-label={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full *:data-[slot=native-select]:h-12 *:data-[slot=native-select]:rounded-xl *:data-[slot=native-select]:px-4 *:data-[slot=native-select]:text-base"
    >
      {items.map((item) => (
        <NativeSelectOption key={item.value} value={item.value}>
          {item.label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
