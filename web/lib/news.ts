export function newsUrl(id: string) {
  try {
    const story = atob(id).split(":")[1]
    if (/^\d+$/.test(story)) return `https://x.com/i/trending/${story}`
  } catch {}
  return "https://x.com/explore"
}
