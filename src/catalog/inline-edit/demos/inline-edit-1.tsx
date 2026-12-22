"use client"

import * as React from "react"
import { FileTextIcon } from "lucide-react"
import { InlineEdit } from "@/components/ui/inline-edit"

const FILES = ["interview-notes.md", "pricing-survey.csv", "summary-draft.md"]

export default function InlineEditProject() {
  const [title, setTitle] = React.useState("Pricing research for the Porto team")
  const [files, setFiles] = React.useState(FILES)
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring">
      <div className="flex flex-col gap-1">
        <InlineEdit label="Project name" value={title} onSave={setTitle} className="text-heading font-medium" />
        <p className="text-ui text-muted-foreground">3 files, edited by Ines Duarte</p>
      </div>
      <ul className="flex flex-col gap-1">
        {files.map((name, i) => (
          <li key={i} className="flex h-8 items-center gap-3 text-ui font-medium">
            <FileTextIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
            <InlineEdit label="File name" value={name} onSave={(next) => setFiles((all) => all.map((f, j) => (j === i ? next : f)))} />
          </li>
        ))}
      </ul>
    </div>
  )
}
