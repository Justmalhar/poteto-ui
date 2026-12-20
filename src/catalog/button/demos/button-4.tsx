"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function ButtonLoading() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="flex items-center gap-2">
      <Button
        loading={loading}
        onClick={() => {
          setLoading(true)
          setTimeout(() => setLoading(false), 1600)
        }}
      >
        Save changes
      </Button>
      <Button variant="secondary" loading>
        Uploading
      </Button>
      <Button variant="outline" disabled>
        Disabled
      </Button>
    </div>
  )
}
