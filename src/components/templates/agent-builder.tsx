"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { useComposerFiles } from "@/components/templates/chat-composer"
import { DEFAULT_DRAFT, VISIBILITY, type AgentDraft } from "@/components/templates/agent-builder-data"
import { AgentBuilderForm, AgentGlyph } from "@/components/templates/agent-builder-form"
import { AgentBuilderPreview } from "@/components/templates/agent-builder-preview"

type AgentBuilderProps = React.ComponentProps<"div"> & {
  defaultDraft?: AgentDraft
}

const PUBLISHED_COPY = {
  private: "Only you can find it in your agents.",
  link: "Anyone with the link can start a chat with it.",
  workspace: "It now shows in the Acme Labs agent directory.",
} as const

function AgentBuilder({ defaultDraft = DEFAULT_DRAFT, className, ...props }: AgentBuilderProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [draft, setDraft] = React.useState(defaultDraft)
  const [saved, setSaved] = React.useState(defaultDraft)
  const [published, setPublished] = React.useState<AgentDraft | null>(null)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [tab, setTab] = React.useState("form")
  const uploads = useComposerFiles((title, description) => toasts.add({ title, description, type: "error" }))
  const agent = { ...draft, files: [...draft.files, ...uploads.items] }
  const name = draft.name.trim() || "Untitled agent"
  const visibility = VISIBILITY.find((option) => option.value === draft.visibility) ?? VISIBILITY[0]

  const patch = (next: Partial<AgentDraft>) => setDraft((prev) => ({ ...prev, ...next }))

  const status = !published ? "Draft" : published === draft ? "Published" : "Unpublished changes"

  const save = () => {
    setSaved(draft)
    toasts.add({ title: "Draft saved", description: `${name} is saved. Only you can see this version.`, type: "success" })
  }

  const publish = () => {
    setPublished(draft)
    setSaved(draft)
    setConfirmOpen(false)
    toasts.add({ title: `${name} is published`, description: PUBLISHED_COPY[draft.visibility], type: "success" })
  }

  return (
    <div ref={rootRef} data-slot="agent-builder" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <header className="flex h-14 shrink-0 items-center gap-2.5 px-3 shadow-[inset_0_-1px_0_var(--border)] @md:px-4">
          <AgentGlyph avatar={draft.avatar} className="size-8 [&_svg]:size-4" />
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h1 className="min-w-0 truncate text-label font-medium text-foreground">{name}</h1>
            <Badge variant={status === "Published" ? "ok" : status === "Draft" ? "secondary" : "warn"} aria-live="polite">
              {status}
            </Badge>
          </div>
          <Button variant="secondary" size="sm" disabled={draft === saved} onClick={save}>
            Save
          </Button>
          <Button size="sm" disabled={draft === published || !draft.name.trim()} onClick={() => setConfirmOpen(true)}>
            Publish
          </Button>
        </header>
        <Tabs value={tab} onValueChange={(value) => setTab(value as string)} className="shrink-0 px-3 pt-3 @2xl:hidden">
          <TabsList className="w-full">
            <TabsTrigger value="form">Configure</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex min-h-0 flex-1">
          <main className={cn("min-h-0 min-w-0 flex-1 overflow-y-auto @2xl:block", tab !== "form" && "hidden")}>
            <AgentBuilderForm
              draft={draft}
              onChange={patch}
              files={agent.files}
              // ponytail: uploads stay in useComposerFiles, which owns their progress; patch({}) marks the draft dirty when they change
              onAddFiles={(files) => {
                if (uploads.add(files)) patch({})
              }}
              onRemoveFile={(id) => {
                if (draft.files.some((file) => file.id === id)) patch({ files: draft.files.filter((file) => file.id !== id) })
                else {
                  uploads.remove(id)
                  patch({})
                }
              }}
            />
          </main>
          <aside
            aria-label="Live preview"
            className={cn("min-h-0 min-w-0 flex-1 bg-stage p-3 @2xl:flex @2xl:max-w-[46%]", tab === "preview" ? "flex" : "hidden")}
          >
            <AgentBuilderPreview agent={agent} className="w-full" />
          </aside>
        </div>
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent container={rootRef}>
            <AlertDialogHeader>
              <AlertDialogTitle>Publish {name}?</AlertDialogTitle>
              <AlertDialogDescription>
                Visibility: {visibility.title}. {visibility.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={publish}>Publish</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Toaster>
    </div>
  )
}

export { AgentBuilder }
export type { AgentBuilderProps }
