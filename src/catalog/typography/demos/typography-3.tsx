"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function TypographyNumerals() {
  const [tokens, setTokens] = useState(1180)

  useEffect(() => {
    const id = setInterval(() => setTokens((value) => (value > 19000 ? 1180 : value + 1 + Math.floor(Math.random() * 97))), 90)
    return () => clearInterval(id)
  }, [])

  const formatted = tokens.toLocaleString("en-US")

  return (
    <div className="@container w-full max-w-xl">
      <div className="flex flex-col gap-3 @md:flex-row">
        <Card size="sm" className="flex-1">
          <CardHeader>
            <CardTitle>Tabular</CardTitle>
            <CardDescription>tabular-nums, for numbers that tick</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-figure font-medium tabular-nums">{formatted}</span>
            <p className="text-caption text-muted-foreground">tokens streamed</p>
          </CardContent>
        </Card>
        <Card size="sm" className="flex-1">
          <CardHeader>
            <CardTitle>Proportional</CardTitle>
            <CardDescription>The default, for static figures</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-figure font-medium proportional-nums">{formatted}</span>
            <p className="text-caption text-muted-foreground">tokens streamed</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
