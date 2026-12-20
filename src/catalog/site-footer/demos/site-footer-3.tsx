"use client"

import { SiteFooter } from "@/components/sections/site-footer"

const subscribe = () => new Promise<void>((resolve) => setTimeout(resolve, 800))

export default function SiteFooterWordmark() {
  return (
    <SiteFooter
      wordmark
      newsletter={{ title: "Release notes by email", description: "A short note whenever Poteto learns something new.", onSubscribe: subscribe }}
    />
  )
}
