export type Post = {
  id: string
  url: string
  author: string
  text: string
  quoted: string | null
  posted_at: string
  reposted_by: string | null
  likes: number
  label: "keep" | "drop" | null
}

export type PostPage = {
  posts: Post[]
  total: number
  page: number
  page_size: number
}

export type Author = { author: string; unseen: number }
