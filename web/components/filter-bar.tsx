"use client"

import * as React from "react"
import { SlidersHorizontalIcon } from "lucide-react"

import { AuthorCombobox } from "@/components/author-combobox"
import { FilterSelect } from "@/components/filter-select"
import { PhoneSelect } from "@/components/phone-select"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { ranges, types, type Selection } from "@/lib/views"

type Props = {
  authors: string[]
  selection: Selection
  onChange: React.Dispatch<React.SetStateAction<Selection>>
}

export function FilterBar({ authors, selection, onChange }: Props) {
  const [text, setText] = React.useState(selection.q)
  const set = (next: Partial<Selection>) =>
    onChange((current) => ({ ...current, ...next, page: 1 }))

  React.useEffect(() => {
    const timer = setTimeout(() => {
      onChange((current) =>
        current.q === text ? current : { ...current, q: text, page: 1 }
      )
    }, 300)
    return () => clearTimeout(timer)
  }, [text, onChange])

  const type = (
    <FilterSelect
      name="Loại"
      value={selection.type}
      items={types}
      onChange={(value) => set({ type: value })}
    />
  )
  const range = (
    <FilterSelect
      name="Thời gian"
      value={selection.range}
      items={ranges}
      onChange={(value) => set({ range: value })}
    />
  )
  const author = (
    <AuthorCombobox
      authors={authors}
      value={selection.author}
      onChange={(value) => set({ author: value })}
    />
  )

  return (
    <div className="flex gap-2 px-3 pt-3 md:flex-wrap md:px-4">
      <Input
        type="search"
        aria-label="Tìm trong bài"
        placeholder="Tìm trong bài..."
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 min-w-0 flex-1 md:h-9 md:max-w-xs"
      />
      <div className="hidden gap-2 md:flex">
        <div className="lg:hidden">{author}</div>
        {type}
        {range}
      </div>
      <Drawer>
        <DrawerTrigger
          render={<Button variant="outline" className="h-11 md:hidden" />}
        >
          <SlidersHorizontalIcon />
          Lọc
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Lọc</DrawerTitle>
          </DrawerHeader>
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
            <PhoneSelect
              name="Người"
              value={selection.author}
              items={[
                { value: "", label: "Mọi người" },
                ...authors.map((name) => ({ value: name, label: name })),
              ]}
              onChange={(value) => set({ author: value })}
            />
            <PhoneSelect
              name="Loại"
              value={selection.type}
              items={types}
              onChange={(value) => set({ type: value })}
            />
            <PhoneSelect
              name="Thời gian"
              value={selection.range}
              items={ranges}
              onChange={(value) => set({ range: value })}
            />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button className="h-12 text-base" />}>
              Xong
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
