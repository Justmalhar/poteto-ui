"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function InputRenameChat() {
  const [title, setTitle] = useState("Refactor the auth middleware")
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg bg-card p-5 sm:flex-row sm:items-center">
      <Input value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Chat title" />
      <div className="flex shrink-0 justify-end gap-2">
        <Button variant="ghost" onClick={() => setTitle("Refactor the auth middleware")}>Cancel</Button>
        <Button disabled={!title.trim()}>Save</Button>
      </div>
    </div>
  )
}
