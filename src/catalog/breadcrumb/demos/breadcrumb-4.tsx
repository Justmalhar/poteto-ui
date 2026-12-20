"use client"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { FolderIcon, Share2Icon } from "lucide-react"

export default function BreadcrumbChatHeader() {
  return (
    <header className="glass flex w-full max-w-xl items-center justify-between gap-3 rounded-full py-1.5 pr-1.5 pl-4 shadow-ring">
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink href="#" className="inline-flex items-center gap-1.5">
              <FolderIcon className="size-3.5" aria-hidden />
              Launch week
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage>Press release draft</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Button variant="ghost" size="sm" className="shrink-0">
        <Share2Icon data-icon="inline-start" />
        Share
      </Button>
    </header>
  )
}
