import * as React from "react"

const URL_PATTERN = /(https?:\/\/\S+)/

export function webLinks(links: string[]) {
  return links.filter((link) => /^https?:\/\//.test(link))
}

export function inlineLinks(text: string, links: string[]) {
  const parts = text.split(URL_PATTERN)
  const shown = parts.filter((_, i) => i % 2 === 1)
  if (shown.length !== links.length || shown.some((url) => url.endsWith("…")))
    return null
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <PostLink key={i} href={links[(i - 1) / 2]}>
        {part}
      </PostLink>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

export function PostLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      className="text-primary underline"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  )
}
