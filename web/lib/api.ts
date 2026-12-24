export type Post = {
  id: string
  url: string
  author: string
  text: string
  quoted: string | null
  posted_at: string
  reposted_by: string | null
  likes: number
  links: string[]
  truncated: boolean
  label: "keep" | "drop" | null
}

export type PostPage = {
  posts: Post[]
  total: number
  page: number
  page_size: number
}

export type Author = { author: string; unseen: number }

export type NewsItem = { id: string; title: string; meta: string }

export type Run = { ran_at: string; post_count: number; error: string }
