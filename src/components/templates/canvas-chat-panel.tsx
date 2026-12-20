"use client"

import * as React from "react"
import { CheckIcon, CodeIcon, CopyIcon, DownloadIcon, EyeIcon, FileCode2Icon, FileTextIcon, LoaderCircleIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CodeBlock } from "@/components/ai/code-block"
import { MarkdownText } from "@/components/ai/markdown-text"
import { useCopy } from "@/components/ai/message-actions"
import { StreamingCaret } from "@/components/ai/streaming-text"
import { CanvasChatPreview } from "@/components/templates/canvas-chat-preview"
import type { Artifact, ArtifactVersion } from "@/components/templates/use-canvas-chat"

function SavedState({ status }: { status: ArtifactVersion["status"] }) {
  if (status === "streaming") {
    return (
      <span className="flex items-center gap-1 text-caption text-muted-foreground">
        <LoaderCircleIcon aria-hidden className="size-3 animate-spin motion-reduce:animate-none" />
        Writing
      </span>
    )
  }
  if (status === "stopped") return <span className="text-caption text-muted-foreground">Stopped, partly written</span>
  return (
    <span className="flex items-center gap-1 text-caption text-muted-foreground">
      <CheckIcon aria-hidden className="size-3 text-ok" />
      Saved
    </span>
  )
}

function download(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function CanvasBody({ artifact, version, view }: { artifact: Artifact; version: ArtifactVersion; view: "preview" | "code" }) {
  const { script } = artifact
  const text = version.variant.content.slice(0, version.shown)
  const streaming = version.status === "streaming"

  if (script.kind === "doc") {
    return (
      <article className="mx-auto w-full max-w-[680px] px-5 py-6 @lg:px-8 @lg:py-8">
        <MarkdownText text={text} streaming={streaming} />
      </article>
    )
  }
  if (view === "preview" && version.status === "done" && version.variant.preview) {
    return <CanvasChatPreview preview={version.variant.preview} />
  }
  if (version.status === "done") {
    return (
      <div className="p-4">
        <CodeBlock code={version.variant.content} language={script.language} filename={script.filename} lineNumbers />
      </div>
    )
  }
  return (
    <div className="p-4" aria-live="polite" aria-busy={streaming}>
      <pre className="overflow-x-auto rounded-md bg-surface p-4 font-mono text-caption whitespace-pre text-foreground">
        {text}
        {streaming && <StreamingCaret />}
      </pre>
      {view === "preview" && !streaming && (
        <p className="mt-3 text-center text-ui text-muted-foreground">Preview needs the finished code. Ask again to write it in full.</p>
      )}
    </div>
  )
}

type CanvasChatPanelProps = {
  artifact: Artifact
  version: number
  onVersionChange: (version: number) => void
  onClose: () => void
}

function CanvasChatPanel({ artifact, version: index, onVersionChange, onClose }: CanvasChatPanelProps) {
  const [view, setView] = React.useState<"preview" | "code">("preview")
  const { copied, copy } = useCopy()
  const version = artifact.versions[index] ?? artifact.versions[artifact.versions.length - 1]
  const react = artifact.script.kind === "react"
  const ready = version.status !== "streaming"
  const items = artifact.versions.map((_, i) => ({ value: String(i), label: `v${i + 1}` }))
  const Icon = react ? FileCode2Icon : FileTextIcon

  return (
    <section
      aria-label={`Canvas: ${artifact.script.title}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) onClose()
      }}
      className="@container flex h-full min-h-0 w-full flex-col bg-background"
    >
      <header className="flex h-14 shrink-0 items-center gap-2 px-3 shadow-[inset_0_-1px_0_var(--border)]">
        <Icon aria-hidden className="hidden size-4 shrink-0 text-ink-3 @sm:block" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-label font-medium text-foreground">{artifact.script.title}</h2>
          <SavedState status={version.status} />
        </div>
        <Select items={items} value={String(index)} onValueChange={(value) => onVersionChange(Number(value))}>
          <SelectTrigger size="sm" aria-label="Version" className="h-7 rounded-full pr-2 pl-2.5 tabular-nums">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {react && (
          <ToggleGroup
            size="sm"
            value={[view]}
            onValueChange={(value: string[]) => value[0] && setView(value[0] as "preview" | "code")}
            aria-label="Canvas view"
          >
            <ToggleGroupItem value="preview" aria-label="Preview">
              <EyeIcon aria-hidden />
              <span className="hidden @xl:inline">Preview</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="code" aria-label="Code">
              <CodeIcon aria-hidden />
              <span className="hidden @xl:inline">Code</span>
            </ToggleGroupItem>
          </ToggleGroup>
        )}
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copied ? "Copied" : "Copy"}
            disabled={!ready}
            onClick={() => copy(version.variant.content)}
            className="text-ink-3 hover:text-foreground"
          >
            {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Download"
            disabled={!ready}
            onClick={() => download(artifact.script.filename, version.variant.content.slice(0, version.shown))}
            className="text-ink-3 hover:text-foreground"
          >
            <DownloadIcon aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Close canvas" onClick={onClose} className="text-ink-3 hover:text-foreground">
            <XIcon aria-hidden />
          </Button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto [&>*]:min-h-full">
        <CanvasBody key={`${artifact.id}-${index}`} artifact={artifact} version={version} view={view} />
      </div>
    </section>
  )
}

export { CanvasChatPanel }
