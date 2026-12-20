"use client"

import * as React from "react"
import { CodeBlock } from "@/components/ai/code-block"

const CODE = `export async function retry<T>(run: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run()
    } catch (error) {
      if (attempt >= attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 100))
    }
  }
}
`

export default function CodeBlockStreaming() {
  const [length, setLength] = React.useState(0)
  React.useEffect(() => {
    const timer = setTimeout(
      () => setLength((n) => (n >= CODE.length ? 0 : Math.min(CODE.length, n + 6))),
      length >= CODE.length ? 2600 : 40
    )
    return () => clearTimeout(timer)
  }, [length])
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <CodeBlock code={CODE.slice(0, length)} language="typescript" filename="retry.ts" className="min-h-64" />
    </div>
  )
}
