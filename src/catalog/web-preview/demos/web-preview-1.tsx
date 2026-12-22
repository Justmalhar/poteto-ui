"use client"

import * as React from "react"
import { WebPreview } from "@/components/ai/web-preview"
import { teaShop } from "@/catalog/web-preview/tea-shop"

export default function WebPreviewShop() {
  const [version, setVersion] = React.useState({ fixed: false, button: "Add to basket" })
  const [next, setNext] = React.useState<typeof version | null>(null)
  const [sent, setSent] = React.useState("")

  // Stands in for the agent and the build.
  React.useEffect(() => {
    if (!next) return
    const id = setTimeout(() => {
      setVersion(next)
      setNext(null)
    }, 2200)
    return () => clearTimeout(id)
  }, [next])

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-3">
      <WebPreview
        srcDoc={teaShop(version)}
        address="moss-and-kettle.preview.example"
        status={next ? "building" : "live"}
        step="Applying the change"
        height={460}
        onFix={(problems) => {
          setSent(problems)
          setNext({ ...version, fixed: true })
        }}
        onEdit={(element, request) => {
          setSent(`${element.selector}: ${request}`)
          setNext({ ...version, button: "Pour me one" })
        }}
      />
      <p className="line-clamp-2 min-h-8 px-1 text-caption text-muted-foreground">{sent && `Sent to the agent: ${sent}`}</p>
    </div>
  )
}
