"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { Composer } from "@/components/ai/composer"
import { Thread } from "@/components/ai/thread"
import { MODELS, modelName } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { KNOWLEDGE_LIMIT, PROJECTS, type Project, type ProjectChat } from "@/components/templates/projects-data"
import { ProjectDetail } from "@/components/templates/projects-detail"
import { ProjectsList, type ProjectsView } from "@/components/templates/projects-list"
import { useScriptedChat, type ChatTurn } from "@/components/templates/use-scripted-chat"

const UPLOAD_TICK_MS = 90
const MAX_MB = 20

type ProjectsProps = React.ComponentProps<"div"> & {
  projects?: Project[]
  /** Opens this project's detail on first render. */
  defaultProjectId?: string
  defaultView?: ProjectsView
  /** Called when a chat row is opened, for hosts that route to the conversation. */
  onOpenChat?: (project: Project, chat: ProjectChat) => void
}

let seq = 0

function titleFrom(prompt: string) {
  const words = prompt.replace(/[?.!]+$/, "").split(/\s+/)
  const title = words.slice(0, 6).join(" ")
  return (words.length > 6 ? `${title}...` : title).replace(/^./, (c) => c.toUpperCase())
}

function ProjectConversation({ item, project, previous, container, onClose }: {
  item: ProjectChat
  project: Project
  previous?: ChatTurn[]
  container: React.RefObject<HTMLDivElement | null>
  onClose: (turns: ChatTurn[]) => void
}) {
  const model = modelName(item.model ?? MODELS[0].id)
  const chat = useScriptedChat({ model })
  const [open, setOpen] = React.useState(true)
  const load = React.useEffectEvent(() => {
    if (previous) chat.restore(previous)
    else chat.load(item.preview || item.title)
  })
  React.useEffect(() => {
    load()
  }, [])

  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={(open) => !open && onClose(chat.reset())}>
      <SheetContent container={container} className="overflow-hidden data-[side=right]:max-w-lg!">
        <SheetHeader>
          <SheetTitle>{item.title}</SheetTitle>
          <SheetDescription>{project.name} with {model}</SheetDescription>
        </SheetHeader>
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          footer={<Composer status={chat.busy ? "streaming" : "idle"} onSubmit={chat.send} onStop={chat.stop} placeholder="Ask a follow-up" />}
        >
          <ChatTurns turns={chat.turns} thinking={chat.thinking} onResume={chat.resume} onRegenerate={chat.regenerate} onSelectVersion={chat.selectVersion} />
        </Thread>
      </SheetContent>
    </Sheet>
  )
}

function Projects({ projects: initial = PROJECTS, defaultProjectId, defaultView = "grid", onOpenChat, className, ...props }: ProjectsProps) {
  const createFormId = React.useId()
  const nameId = `${createFormId}-name`
  const descriptionId = `${createFormId}-description`
  const rootRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [projects, setProjects] = React.useState(initial)
  const [openId, setOpenId] = React.useState<string | null>(defaultProjectId ?? null)
  const [view, setView] = React.useState(defaultView)
  const [freshChat, setFreshChat] = React.useState<string | null>(null)
  const [openChat, setOpenChat] = React.useState<ProjectChat | null>(null)
  const [transcripts, setTranscripts] = React.useState(() => new Map<string, Map<string, ChatTurn[]>>())
  const [creating, setCreating] = React.useState(false)
  const [draft, setDraft] = React.useState({ name: "", description: "" })
  const [nameError, setNameError] = React.useState<string | null>(null)

  const project = projects.find((p) => p.id === openId) ?? null
  const uploading = projects.some((p) => p.files.some((f) => f.progress !== undefined))

  React.useEffect(() => {
    if (!uploading) return
    const timer = setInterval(() => {
      setProjects((prev) =>
        prev.map((p) => ({
          ...p,
          files: p.files.map((f, i) => {
            if (f.progress === undefined) return f
            const progress = f.progress + 0.06 + (i % 3) * 0.03
            return { ...f, progress: progress >= 1 ? undefined : progress }
          }),
        }))
      )
    }, UPLOAD_TICK_MS)
    return () => clearInterval(timer)
  }, [uploading])

  const patch = (id: string, next: (p: Project) => Partial<Project>) => setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...next(p) } : p)))

  const open = (id: string | null) => {
    setOpenId(id)
    setFreshChat(null)
    setOpenChat(null)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  const addFiles = (target: Project, files: File[]) => {
    const used = target.files.reduce((sum, f) => sum + (typeof f.size === "number" ? f.size : 0), 0)
    const tooBig = files.filter((f) => f.size > MAX_MB * 1024 ** 2)
    let room = KNOWLEDGE_LIMIT - used
    const accepted = files.filter((f) => {
      if (f.size > MAX_MB * 1024 ** 2 || f.size > room) return false
      room -= f.size
      return true
    })
    if (tooBig.length) toasts.add({ title: `${tooBig[0].name} is too large`, description: `Files can be up to ${MAX_MB} MB each.`, type: "error" })
    else if (accepted.length < files.length) toasts.add({ title: "Project knowledge is full", description: "Remove a file to make room.", type: "error" })
    if (!accepted.length) return
    patch(target.id, (p) => ({ files: [...p.files, ...accepted.map((f) => ({ id: `u${++seq}`, name: f.name, size: f.size, progress: 0 }))], updated: "Updated just now" }))
  }

  const create = (event: React.FormEvent) => {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) return setNameError("Give the project a name.")
    if (projects.some((p) => p.name.toLowerCase() === name.toLowerCase())) return setNameError("A project with this name exists.")
    const id = `new-${++seq}`
    setProjects((prev) => [{ id, name, description: draft.description.trim() || "No description yet.", updated: "Updated just now", instructions: "", files: [], chats: [] }, ...prev])
    setCreating(false)
    open(id)
  }

  return (
    <div ref={rootRef} data-slot="projects" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-stage", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          {project ? (
            <div key={project.id} className="animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
              <ProjectDetail
                project={project}
                freshChat={freshChat}
                onBack={() => open(null)}
                onStar={() => patch(project.id, (p) => ({ starred: !p.starred }))}
                onSaveInstructions={(instructions) => {
                  patch(project.id, () => ({ instructions, updated: "Updated just now" }))
                }}
                onAddFiles={(files) => addFiles(project, files)}
                onRemoveFile={(fileId) => patch(project.id, (p) => ({ files: p.files.filter((f) => f.id !== fileId) }))}
                onStartChat={(prompt, model) => {
                  const id = `c-new-${++seq}`
                  const chat = { id, title: titleFrom(prompt), preview: prompt, updated: "Just now", model }
                  patch(project.id, (p) => ({ chats: [chat, ...p.chats], updated: "Updated just now" }))
                  setFreshChat(id)
                  if (onOpenChat) toasts.add({ title: "Chat started", description: `Added to ${project.name}.`, type: "success" })
                  else setOpenChat(chat)
                }}
                onOpenChat={(chat) => {
                  if (onOpenChat) onOpenChat(project, chat)
                  else setOpenChat(chat)
                }}
              />
            </div>
          ) : (
            <div className="animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
              <ProjectsList
                projects={projects}
                view={view}
                onViewChange={setView}
                onOpen={open}
                onStar={(id) => patch(id, (p) => ({ starred: !p.starred }))}
                onCreate={() => {
                  setDraft({ name: "", description: "" })
                  setNameError(null)
                  setCreating(true)
                }}
              />
            </div>
          )}
        </div>

        {project && openChat && (
          <ProjectConversation
            key={openChat.id}
            item={openChat}
            project={project}
            previous={transcripts.get(project.id)?.get(openChat.id)}
            container={rootRef}
            onClose={(turns) => {
              setTranscripts((previous) => {
                const chats = new Map(previous.get(project.id)).set(openChat.id, turns)
                return new Map(previous).set(project.id, chats)
              })
              setOpenChat(null)
            }}
          />
        )}

        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogContent container={rootRef}>
            <DialogHeader>
              <DialogTitle>New project</DialogTitle>
              <DialogDescription>Keep related chats, files and instructions in one place.</DialogDescription>
            </DialogHeader>
            <form id={createFormId} noValidate onSubmit={create} className="flex flex-col gap-4">
              <Field data-invalid={nameError ? true : undefined}>
                <FieldLabel htmlFor={nameId}>Name</FieldLabel>
                <Input
                  id={nameId}
                  autoFocus
                  placeholder="Pricing page rewrite"
                  value={draft.name}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, name: e.target.value }))
                    setNameError(null)
                  }}
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? `${nameId}-error` : undefined}
                />
                <FieldError id={`${nameId}-error`}>{nameError}</FieldError>
              </Field>
              <Field>
                <FieldLabel htmlFor={descriptionId}>What is it for?</FieldLabel>
                <Textarea
                  id={descriptionId}
                  placeholder="Optional. A line so teammates know what lives here."
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                  className="min-h-20"
                />
              </Field>
            </form>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <Button type="submit" form={createFormId}>
                Create project
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Toaster>
    </div>
  )
}

export { Projects }
export type { ProjectsProps }
