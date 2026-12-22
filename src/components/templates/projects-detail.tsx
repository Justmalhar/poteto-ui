"use client"

import * as React from "react"
import { ArrowLeftIcon, CheckIcon, MessageSquareIcon, PaperclipIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"
import { Attachments, formatBytes } from "@/components/ai/attachments"
import { Composer } from "@/components/ai/composer"
import { ModelPicker } from "@/components/ai/model-picker"
import { MODELS } from "@/components/templates/chat-composer"
import { KNOWLEDGE_LIMIT, type Project, type ProjectChat } from "@/components/templates/projects-data"
import { StarButton } from "@/components/templates/projects-list"

const SAVE_MS = 700

function Panel({ title, description, action, children }: { title: string; description?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4">
      <div className="flex min-h-7 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-label font-medium text-foreground">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-caption text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function InstructionsPanel({ value, onSave }: { value: string; onSave: (next: string) => void }) {
  const [draft, setDraft] = React.useState(value)
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle")
  const dirty = draft !== value

  React.useEffect(() => {
    if (state !== "saving") return
    const timer = setTimeout(() => {
      onSave(draft)
      setState("saved")
    }, SAVE_MS)
    return () => clearTimeout(timer)
  }, [state, draft, onSave])

  return (
    <Panel
      title="Instructions"
      description="Every chat in this project follows these"
      action={
        <span aria-live="polite" className="flex h-7 items-center text-caption text-muted-foreground">
          {dirty && state !== "saving" ? "Unsaved" : state === "saved" ? (
            <span className="flex items-center gap-1">
              <CheckIcon aria-hidden className="size-3.5 text-ok" />
              Saved
            </span>
          ) : null}
        </span>
      }
    >
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (dirty) setState("saving")
        }}
      >
        <Textarea
          aria-label="Project instructions"
          value={draft}
          placeholder="Tell Poteto how to work in this project: tone, format, what to always check."
          onChange={(e) => {
            setDraft(e.target.value)
            setState("idle")
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              if (dirty) setState("saving")
            }
          }}
          className="max-h-64 min-h-32 text-ui"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="hidden items-center gap-1 text-caption text-muted-foreground pointer-fine:flex">
            <Kbd>⌘</Kbd>
            <Kbd>Enter</Kbd>
            to save
          </span>
          <div className="ml-auto flex gap-1.5">
            {dirty && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(value)} disabled={state === "saving"}>
                Discard
              </Button>
            )}
            <Button type="submit" size="sm" variant="secondary" disabled={!dirty} loading={state === "saving"} className="min-w-14">
              Save
            </Button>
          </div>
        </div>
      </form>
    </Panel>
  )
}

function KnowledgePanel({ project, onAddFiles, onRemoveFile }: { project: Project; onAddFiles: (files: File[]) => void; onRemoveFile: (id: string) => void }) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const bytes = project.files.reduce((sum, f) => sum + (typeof f.size === "number" ? f.size : 0), 0)
  const share = Math.min(1, bytes / KNOWLEDGE_LIMIT)
  return (
    <Panel
      title="Knowledge"
      description={`${project.files.length} ${project.files.length === 1 ? "file" : "files"}, ${formatBytes(bytes) ?? "0 B"} of ${formatBytes(KNOWLEDGE_LIMIT)}`}
      action={
        <>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              onAddFiles(Array.from(e.target.files ?? []))
              e.target.value = ""
            }}
          />
          <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
            <PaperclipIcon aria-hidden data-icon="inline-start" />
            Add files
          </Button>
        </>
      }
    >
      <div
        role="meter"
        aria-label="Knowledge used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
        className="h-1 w-full overflow-hidden rounded-full bg-track"
      >
        <span className={cn("block h-full rounded-full bg-foreground transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none", share > 0.9 && "bg-warn")} style={{ width: `${share * 100}%` }} />
      </div>
      {project.files.length ? (
        <Attachments items={project.files} onRemove={onRemoveFile} className="grid grid-cols-1 gap-2 @xl:grid-cols-2 @3xl:grid-cols-1 [&_[data-slot=attachment]]:w-full" />
      ) : (
        <p className="rounded-sm bg-wash-faint px-3 py-4 text-center text-ui text-muted-foreground">Add docs, code or data. Poteto reads them in every chat here.</p>
      )}
    </Panel>
  )
}

function ChatRow({ chat, fresh, onOpen }: { chat: ProjectChat; fresh: boolean; onOpen: () => void }) {
  return (
    <li className="relative flex min-w-0 items-center gap-3 px-4 py-3 transition-colors duration-[160ms] has-[button:hover]:bg-wash-faint">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-ink-3">
        <MessageSquareIcon aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2">
          <button type="button" onClick={onOpen} className="focus-ring truncate rounded-xs text-left text-label font-medium text-foreground outline-none after:absolute after:inset-0">
            {chat.title}
          </button>
          {fresh && <Badge variant="secondary">New</Badge>}
        </span>
        <span className="truncate text-caption text-muted-foreground">{chat.preview}</span>
      </div>
      <span className="hidden shrink-0 text-caption text-muted-foreground @md:block">{chat.updated}</span>
    </li>
  )
}

type ProjectDetailProps = {
  project: Project
  freshChat: string | null
  onBack: () => void
  onStar: () => void
  onSaveInstructions: (value: string) => void
  onAddFiles: (files: File[]) => void
  onRemoveFile: (id: string) => void
  onStartChat: (prompt: string, model: string) => void
  onOpenChat: (chat: ProjectChat) => void
}

function ProjectDetail({ project, freshChat, onBack, onStar, onSaveInstructions, onAddFiles, onRemoveFile, onStartChat, onOpenChat }: ProjectDetailProps) {
  const [model, setModel] = React.useState(MODELS[0].id)
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-3 pt-3 pb-10 @md:px-6 @md:pt-5">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 text-ink-64 hover:text-foreground">
          <ArrowLeftIcon aria-hidden data-icon="inline-start" />
          All projects
        </Button>
        <StarButton project={project} onToggle={onStar} className="-mr-1" />
      </div>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-heading font-medium text-foreground">{project.name}</h1>
        <p className="max-w-[60ch] text-ui text-pretty text-muted-foreground">{project.description}</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-3 @3xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3">
          <Composer
            placeholder={`Start a chat in ${project.name}`}
            onSubmit={(value) => value.trim() && onStartChat(value.trim(), model)}
            model={<ModelPicker models={MODELS} value={model} onValueChange={setModel} align="start" />}
          />
          <section aria-labelledby="project-chats" className="flex min-w-0 flex-col overflow-hidden rounded-lg bg-card">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <h2 id="project-chats" className="text-label font-medium text-foreground">
                Chats
              </h2>
              <span className="text-caption text-muted-foreground">{project.chats.length}</span>
            </div>
            {project.chats.length ? (
              <ul aria-live="polite" className="flex flex-col divide-y divide-border">
                {project.chats.map((chat) => (
                  <ChatRow key={chat.id} chat={chat} fresh={chat.id === freshChat} onOpen={() => onOpenChat(chat)} />
                ))}
              </ul>
            ) : (
              <p className="px-4 pt-2 pb-6 text-ui text-muted-foreground">No chats yet. Ask something above and it lands here.</p>
            )}
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <InstructionsPanel key={project.id} value={project.instructions} onSave={onSaveInstructions} />
          <KnowledgePanel project={project} onAddFiles={onAddFiles} onRemoveFile={onRemoveFile} />
        </div>
      </div>
    </div>
  )
}

export { ProjectDetail }
export type { ProjectDetailProps }
