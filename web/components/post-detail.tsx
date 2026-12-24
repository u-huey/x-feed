"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostText } from "@/components/post-body"
import { inlineLinks, PostLink, webLinks } from "@/components/post-links"
import { PostShell } from "@/components/post-shell"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Label } from "@/hooks/use-marking"
import { useIsMobile } from "@/hooks/use-mobile"
import type { Post } from "@/lib/api"
import { cn } from "@/lib/utils"

type Props = {
  post?: Post
  label: Label
  open: boolean
  onClose: () => void
  onDecide: (post: Post, label: Label) => void
}

export function PostDetail({ post, label, open, onClose, onDecide }: Props) {
  const closeButton = React.useRef<HTMLButtonElement>(null)
  const mobile = useIsMobile()
  if (!post) return null
  const links = webLinks(post.links)
  const linked = post.text ? inlineLinks(post.text, links) : null

  const drop = () => onDecide(post, label === "drop" ? null : "drop")
  const keep = () => onDecide(post, label === "keep" ? null : "keep")

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        initialFocus={closeButton}
        className="flex max-w-full flex-col gap-0 overflow-hidden bg-tray p-0 text-base max-md:top-0 max-md:left-0 max-md:h-dvh max-md:translate-x-0 max-md:translate-y-0 max-md:gap-4 max-md:rounded-none max-md:bg-background max-md:p-3 sm:max-w-full md:max-h-[85dvh] md:max-w-lg md:rounded-2xl"
      >
        <DialogTitle className="sr-only">Bài của {post.author}</DialogTitle>
        <PostShell
          post={post}
          face
          footer={
            !mobile && (
              <>
                <Button
                  variant={label === "drop" ? "secondary" : "outline"}
                  className="h-9 px-5"
                  aria-label={label === "drop" ? "Đã bỏ" : "Bỏ"}
                  aria-pressed={label === "drop"}
                  onClick={drop}
                >
                  <XIcon />
                  {label === "drop" ? "Đã bỏ" : "Bỏ"}
                </Button>
                <Button
                  className="h-9 px-5"
                  aria-label={label === "keep" ? "Đã giữ" : "Giữ"}
                  aria-pressed={label === "keep"}
                  onClick={keep}
                >
                  <CheckIcon />
                  {label === "keep" ? "Đã giữ" : "Giữ"}
                </Button>
              </>
            )
          }
          actions={
            <>
              {!mobile && <OpenPost post={post} />}
              <DialogClose
                render={
                  <Button
                    ref={closeButton}
                    variant="ghost"
                    size="icon"
                    className="size-11 md:size-9"
                    aria-label="Đóng"
                  />
                }
              >
                <XIcon />
              </DialogClose>
            </>
          }
          className={cn(
            "min-h-0 flex-1 overflow-hidden",
            !mobile && "rounded-none ring-0"
          )}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 text-lg md:text-base">
            <PostText post={post}>{linked}</PostText>
            {!linked && links.length > 0 && (
              <ul className="flex flex-col gap-1 border-t pt-3 text-sm [overflow-wrap:anywhere]">
                {links.map((link) => (
                  <li key={link}>
                    <PostLink href={link}>{link}</PostLink>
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
        {mobile && (
          <div className="flex shrink-0 items-center justify-center gap-6">
            <span aria-hidden className="size-11" />
            <Button
              variant={label === "drop" ? "secondary" : "outline"}
              className="size-16 rounded-full bg-card"
              aria-label={label === "drop" ? "Đã bỏ" : "Bỏ"}
              aria-pressed={label === "drop"}
              onClick={drop}
            >
              <XIcon className="size-6" />
            </Button>
            <Button
              className="size-16 rounded-full"
              aria-label={label === "keep" ? "Đã giữ" : "Giữ"}
              aria-pressed={label === "keep"}
              onClick={keep}
            >
              <CheckIcon className="size-6" />
            </Button>
            <OpenPost post={post} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
