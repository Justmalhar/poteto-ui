"use client"

import { useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"

const branches = [
  "Use a queue: the worker retries failed jobs with exponential backoff.",
  "Use a cron job that sweeps failed rows every five minutes.",
  "Use database triggers so retries happen inside the transaction.",
]

export default function ButtonGroupBranches() {
  const [index, setIndex] = useState(1)
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <p className="text-prose text-foreground">{branches[index]}</p>
      <ButtonGroup aria-label="Response versions">
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label="Previous version"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <ButtonGroupText className="h-7 px-1.5 text-caption tabular-nums">
          {index + 1} / {branches.length}
        </ButtonGroupText>
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label="Next version"
          disabled={index === branches.length - 1}
          onClick={() => setIndex((i) => i + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </ButtonGroup>
    </div>
  )
}
