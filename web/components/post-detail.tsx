"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-body"
import { PostShell } from "@/components/post-shell"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Label } from "@/hooks/use-marking"
import type { Post } from "@/lib/api"

type Props = {
  post?: Post
  label: Label
  open: boolean
  onClose: () => void
  onDecide: (post: Post, label: Label) => void
}

export function PostDetail({ post, label, open, onClose, onDecide }: Props) {
  const closeButton = React.useRef<HTMLButtonElement>(null)
  if (!post) return null
  const links = post.links.filter((link) => /^https?:\/\//.test(link))

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        initialFocus={closeButton}
        className="flex max-w-full flex-col gap-0 overflow-hidden bg-tray p-0 text-base max-md:top-0 max-md:left-0 max-md:h-dvh max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none sm:max-w-full md:max-h-[85dvh] md:max-w-2xl"
      >
        <DialogTitle className="sr-only">Bài của {post.author}</DialogTitle>
        <PostShell
          post={post}
          face
          className="min-h-0 flex-1 overflow-hidden rounded-none ring-0"
        >
          <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-5 text-lg md:text-base">
            <PostText post={post} />
            {links.length > 0 && (
              <ul className="flex flex-col gap-1 border-t pt-3 text-sm [overflow-wrap:anywhere]">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      className="text-primary underline"
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {post.truncated && (
              <p className="text-sm text-muted-foreground">
                Bài này mới lấy được một phần. Mở trên X để đọc hết.
              </p>
            )}
          </div>
        </PostShell>
        <DialogClose
          render={
            <Button
              ref={closeButton}
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 size-11"
              aria-label="Đóng"
            />
          }
        >
          <XIcon />
        </DialogClose>
        <div className="flex shrink-0 items-center justify-center gap-6 p-3">
          <span aria-hidden className="size-11" />
          <Button
            variant={label === "drop" ? "secondary" : "outline"}
            className="size-16 rounded-full"
            aria-label={label === "drop" ? "Đã bỏ" : "Bỏ"}
            aria-pressed={label === "drop"}
            onClick={() => onDecide(post, label === "drop" ? null : "drop")}
          >
            <XIcon className="size-6" />
          </Button>
          <Button
            className="size-16 rounded-full"
            aria-label={label === "keep" ? "Đã giữ" : "Giữ"}
            aria-pressed={label === "keep"}
            onClick={() => onDecide(post, label === "keep" ? null : "keep")}
          >
            <CheckIcon className="size-6" />
          </Button>
          <OpenPost post={post} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
