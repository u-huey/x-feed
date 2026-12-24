"use client"

import { CheckIcon, XIcon } from "lucide-react"

import { OpenPost } from "@/components/open-post"
import { PostByline, PostText } from "@/components/post-body"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { Label } from "@/hooks/use-marking"
import { useIsMobile } from "@/hooks/use-mobile"
import type { Post } from "@/lib/api"

type Props = {
  post?: Post
  label: Label
  open: boolean
  onClose: () => void
  onDecide: (post: Post, label: Label) => void
}

export function PostDetail({ post, label, open, onClose, onDecide }: Props) {
  const mobile = useIsMobile()
  if (!post) return null
  const title = `Bài của ${post.author}`
  const change = (next: boolean) => !next && onClose()
  const body = <DetailBody post={post} />
  const actions = (
    <div className="flex items-center gap-3">
      <Button
        variant={label === "drop" ? "secondary" : "outline"}
        className="h-11 flex-1"
        aria-pressed={label === "drop"}
        onClick={() => onDecide(post, label === "drop" ? null : "drop")}
      >
        <XIcon />
        {label === "drop" ? "Đã bỏ" : "Bỏ"}
      </Button>
      <Button
        className="h-11 flex-1"
        aria-pressed={label === "keep"}
        onClick={() => onDecide(post, label === "keep" ? null : "keep")}
      >
        <CheckIcon />
        {label === "keep" ? "Đã giữ" : "Giữ"}
      </Button>
      <OpenPost post={post} />
    </div>
  )

  if (mobile) {
    return (
      <Drawer open={open} onOpenChange={change}>
        <DrawerContent>
          <DrawerHeader className="relative min-h-16 justify-center pt-0">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerClose
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 size-11"
                  aria-label="Đóng"
                />
              }
            >
              <XIcon />
            </DrawerClose>
          </DrawerHeader>
          {body}
          <DrawerFooter>{actions}</DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Sheet open={open} onOpenChange={change}>
      <SheetContent className="gap-0 data-[side=right]:sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        {body}
        <SheetFooter>{actions}</SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function DetailBody({ post }: { post: Post }) {
  const links = post.links.filter((link) => /^https?:\/\//.test(link))
  return (
    <div className="flex min-h-0 flex-1 flex-col px-3">
      <Card className="min-h-0 flex-1 gap-0 bg-tray py-0">
        <div className="px-4 py-2.5">
          <PostByline post={post} />
        </div>
        <Card className="min-h-0 flex-1 gap-4 overflow-y-auto p-4 text-base">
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
        </Card>
      </Card>
    </div>
  )
}
