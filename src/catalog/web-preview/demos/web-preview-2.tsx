"use client"

import * as React from "react"
import { WebPreview } from "@/components/ai/web-preview"
import { teaShop } from "@/catalog/web-preview/tea-shop"

const OUTPUT = `src/basket.tsx:41:18
Type error: Property "discount" does not exist on type "Basket".

  40 |   const total = basket.items.reduce(add, 0)
> 41 |   return total - basket.discount
     |                         ^`

export default function WebPreviewFailedBuild() {
  const [fixing, setFixing] = React.useState(false)
  const [fixed, setFixed] = React.useState(false)
  React.useEffect(() => {
    if (!fixing) return
    const id = setTimeout(() => {
      setFixing(false)
      setFixed(true)
    }, 2400)
    return () => clearTimeout(id)
  }, [fixing])
  return (
    <WebPreview
      className="max-w-[600px]"
      srcDoc={teaShop({ fixed: true })}
      address="moss-and-kettle.preview.example"
      status={fixing ? "building" : fixed ? "live" : "failed"}
      step="Checking types"
      buildError={OUTPUT}
      height={340}
      onFix={() => setFixing(true)}
    />
  )
}
