import { flushSync } from "react-dom"

export function animate(update: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduced || !document.startViewTransition) return update()
  document.startViewTransition(() => flushSync(update)).ready.catch(() => {})
}
