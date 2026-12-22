"use client"

import { useState } from "react"
import { Play, RotateCcw } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const springs = [
  { name: "snappy", stiffness: 380, damping: 34, mass: 0.7, use: "Layout, reorders, stop to send" },
  { name: "bouncy", stiffness: 500, damping: 18, mass: 0.6, use: "Reactions, avatar joining" },
]

export default function MotionSprings() {
  const [on, setOn] = useState(false)
  const reduce = useReducedMotion()

  return (
    <div className="@container flex w-full max-w-2xl flex-col items-end gap-3">
      <div className="flex w-full flex-col gap-3 @lg:flex-row">
        {springs.map((spring) => (
          <Card key={spring.name} size="sm" className="flex-1">
            <CardHeader>
              <CardTitle>{spring.name}</CardTitle>
              <CardDescription>{spring.use}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex h-9 rounded-full bg-track p-1" style={{ justifyContent: on ? "flex-end" : "flex-start" }}>
                <motion.span layout transition={reduce ? { duration: 0 } : { type: "spring", stiffness: spring.stiffness, damping: spring.damping, mass: spring.mass }} className="flex h-7 items-center rounded-full bg-card px-3 text-ui font-medium shadow-ring">
                  Send
                </motion.span>
              </div>
              <code className="font-mono text-meta text-muted-foreground">
                stiffness {spring.stiffness}, damping {spring.damping}, mass {spring.mass}
              </code>
            </CardContent>
          </Card>
        ))}
      </div>
      <Button variant="secondary" size="sm" className="bg-card hover:bg-wash-firm" onClick={() => setOn((value) => !value)}>
        {on ? <RotateCcw /> : <Play />}
        {on ? "Reset" : "Play"}
      </Button>
    </div>
  )
}
