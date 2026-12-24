"use client"

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"

type Props = { authors: string[]; value: string; onChange: (author: string) => void }

export function AuthorCombobox({ authors, value, onChange }: Props) {
  return (
    <Combobox items={authors} value={value || null} onValueChange={(next) => onChange(next ?? "")}>
      <ComboboxInput aria-label="Người" placeholder="Người" showClear className="h-11 w-full md:h-9 md:w-44" />
      <ComboboxContent>
        <ComboboxEmpty>Không có ai.</ComboboxEmpty>
        <ComboboxList>
          {(author: string) => (
            <ComboboxItem key={author} value={author}>
              {author}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
