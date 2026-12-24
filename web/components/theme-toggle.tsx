"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const themes = [
  { value: "system", title: "Theo máy", icon: MonitorIcon },
  { value: "light", title: "Sáng", icon: SunIcon },
  { value: "dark", title: "Tối", icon: MoonIcon },
]

const never = () => () => {}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    never,
    () => true,
    () => false
  )

  return (
    <ToggleGroup
      aria-label="Nền"
      variant="outline"
      value={mounted && theme ? [theme] : []}
      onValueChange={(next) => next[0] && setTheme(next[0])}
    >
      {themes.map((item) => (
        <ToggleGroupItem key={item.value} value={item.value} aria-label={item.title} className="size-11 md:size-9">
          <item.icon />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
