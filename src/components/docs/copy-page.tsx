"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { CheckIcon, ChevronDownIcon, CopyIcon, FileTextIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const MESSAGE = { idle: "", copied: "Page copied as Markdown", failed: "The page could not be copied" }

async function fetchText(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return new Blob([await response.text()], { type: "text/plain" })
}

// Copies the Markdown version of the page it sits on, or hands its address to an assistant.
export function CopyPage({ site, claude, chatgpt }: { site: string; claude: ReactNode; chatgpt: ReactNode }) {
  const markdown = `${usePathname()}.md`
  const [status, setStatus] = useState<keyof typeof MESSAGE>("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    setStatus("idle")
    try {
      // Safari only allows a write that starts during the click, so the clipboard gets the pending text.
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": fetchText(markdown) })])
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
    timer.current = setTimeout(() => setStatus("idle"), 2400)
  }

  const prompt = encodeURIComponent(`Read ${site}${markdown} and help me use it in my project.`)

  return (
    <>
      <ButtonGroup aria-label="Use this page with an assistant">
        <Button variant="outline" onClick={copy}>
          {status === "copied" ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
          {status === "failed" ? "Not copied" : "Copy page"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="More ways to use this page" />}>
            <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem render={<a href={markdown} target="_blank" rel="noreferrer" />}>
              <FileTextIcon />
              View as Markdown
            </DropdownMenuItem>
            <DropdownMenuItem render={<a href={`https://claude.ai/new?q=${prompt}`} target="_blank" rel="noreferrer" />}>
              {claude}
              Open in Claude
            </DropdownMenuItem>
            <DropdownMenuItem render={<a href={`https://chatgpt.com/?q=${prompt}`} target="_blank" rel="noreferrer" />}>
              {chatgpt}
              Open in ChatGPT
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <span className="sr-only" role="status">{MESSAGE[status]}</span>
    </>
  )
}
