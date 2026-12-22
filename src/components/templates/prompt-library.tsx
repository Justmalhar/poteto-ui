"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, SearchIcon, SearchXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { Composer } from "@/components/ai/composer"
import { Thread } from "@/components/ai/thread"
import { ChatTurns } from "@/components/templates/chat-turns"
import { CATEGORIES, PROMPTS, parseVariables, type SavedPrompt } from "@/components/templates/prompt-library-data"
import { PromptDetail } from "@/components/templates/prompt-library-detail"
import { PromptEditor, type PromptDraft } from "@/components/templates/prompt-library-editor"
import { useScriptedChat } from "@/components/templates/use-scripted-chat"

type PromptLibraryProps = React.ComponentProps<"div"> & {
  prompts?: SavedPrompt[]
  categories?: string[]
  defaultPromptId?: string
  /** Field values to start with, keyed by prompt id and then field name. */
  defaultValues?: Record<string, Record<string, string>>
  /** Called with the filled prompt when someone picks Use in chat. */
  onUse?: (text: string, prompt: SavedPrompt) => void
}

let seq = 0

function PromptConversation({ title, text, container, onClose }: {
  title: string
  text: string
  container: React.RefObject<HTMLDivElement | null>
  onClose: () => void
}) {
  const chat = useScriptedChat({ model: "Poteto Large" })
  const [open, setOpen] = React.useState(true)
  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={(open) => !open && onClose()}>
      <SheetContent container={container} className="overflow-hidden data-[side=right]:max-w-lg!">
        <SheetHeader>
          <SheetTitle>New chat</SheetTitle>
          <SheetDescription>Prompt from {title}</SheetDescription>
        </SheetHeader>
        <Thread
          streaming={chat.busy}
          className="min-h-0 flex-1"
          footer={<Composer defaultValue={text} status={chat.busy ? "streaming" : "idle"} onSubmit={chat.send} onStop={chat.stop} />}
        >
          <ChatTurns turns={chat.turns} thinking={chat.thinking} onResume={chat.resume} onRegenerate={chat.regenerate} onSelectVersion={chat.selectVersion} />
        </Thread>
      </SheetContent>
    </Sheet>
  )
}

function PromptLibrary({ prompts: initial = PROMPTS, categories = CATEGORIES, defaultPromptId, defaultValues = {}, onUse, className, ...props }: PromptLibraryProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [prompts, setPrompts] = React.useState(initial)
  const [selectedId, setSelectedId] = React.useState(defaultPromptId ?? initial[0]?.id ?? null)
  const [drilled, setDrilled] = React.useState(defaultPromptId !== undefined)
  const [category, setCategory] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [values, setValues] = React.useState<Record<string, Record<string, string>>>(defaultValues)
  const [editor, setEditor] = React.useState<{ open: boolean; id: string | null; session: number }>({ open: false, id: null, session: 0 })
  const [conversation, setConversation] = React.useState<{ title: string; text: string } | null>(null)

  const q = query.trim().toLowerCase()
  const shown = prompts.filter((p) => (!category || p.category === category) && (!q || `${p.title} ${p.description} ${p.body}`.toLowerCase().includes(q)))
  const selected = prompts.find((p) => p.id === selectedId) ?? null
  const editing = editor.id ? (prompts.find((p) => p.id === editor.id) ?? null) : null

  const openEditor = (id: string | null) => setEditor((e) => ({ open: true, id, session: e.session + 1 }))

  const save = (draft: PromptDraft) => {
    if (editor.id) {
      setPrompts((prev) => prev.map((p) => (p.id === editor.id ? { ...p, ...draft, updated: "Edited just now" } : p)))
      toasts.add({ title: "Prompt saved", description: draft.title, type: "success" })
    } else {
      const id = `prompt-${++seq}`
      setPrompts((prev) => [{ id, ...draft, updated: "Created just now", uses: 0 }, ...prev])
      setSelectedId(id)
      setDrilled(true)
      setCategory(null)
      setQuery("")
      toasts.add({ title: "Prompt created", description: `${draft.title} has ${parseVariables(draft.body).length} fields.`, type: "success" })
    }
    setEditor((e) => ({ ...e, open: false }))
  }

  // Up and Down move through the list, like a mail or notes sidebar.
  const onListKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const items = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-prompt]") ?? [])
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    event.preventDefault()
    items[(at + (event.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus()
  }

  return (
    <div ref={rootRef} data-slot="prompt-library" className={cn("@container/library relative flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <aside
          aria-label="Saved prompts"
          className={cn("min-h-0 w-full shrink-0 flex-col gap-3 bg-stage p-3 @3xl/library:flex @3xl/library:w-80", drilled ? "hidden" : "flex")}
        >
          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <h1 className="font-display text-heading font-semibold tracking-tight text-foreground">Prompts</h1>
            <Button size="sm" onClick={() => openEditor(null)}>
              <PlusIcon aria-hidden data-icon="inline-start" />
              New
            </Button>
          </div>
          <InputGroup className="bg-card">
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput type="search" aria-label="Search prompts" placeholder="Search prompts" value={query} onChange={(e) => setQuery(e.target.value)} />
          </InputGroup>
          <div role="group" aria-label="Category" className="flex shrink-0 flex-wrap gap-1">
            {[null, ...categories].map((c) => (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className="press focus-ring h-7 shrink-0 rounded-full px-3 text-ui font-medium text-ink-64 transition-colors duration-[160ms] hover:bg-wash-firm hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-ring dark:aria-pressed:bg-rule"
              >
                {c ?? "All"}
              </button>
            ))}
          </div>
          {shown.length ? (
            <ul ref={listRef} onKeyDown={onListKey} className="-mx-1 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-1 pb-1">
              {shown.map((p) => {
                const active = p.id === selectedId
                const fields = parseVariables(p.body).length
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      data-prompt
                      aria-current={active ? "true" : undefined}
                      onClick={() => {
                        setSelectedId(p.id)
                        setDrilled(true)
                      }}
                      className="press focus-ring group/row flex w-full min-w-0 items-center gap-2 rounded-sm px-3 py-2.5 text-left transition-colors duration-[160ms] hover:bg-wash-firm @3xl/library:aria-[current=true]:bg-card @3xl/library:aria-[current=true]:shadow-ring"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-ui font-medium text-foreground">{p.title}</span>
                        <span className="truncate text-caption text-muted-foreground">
                          {p.category}, {fields} {fields === 1 ? "field" : "fields"}
                        </span>
                      </span>
                      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-ink-3 @3xl/library:hidden" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Empty className="p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-card">
                  <SearchXIcon />
                </EmptyMedia>
                <EmptyTitle>No prompts found</EmptyTitle>
                <EmptyDescription>Try another word or category.</EmptyDescription>
              </EmptyHeader>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery("")
                  setCategory(null)
                }}
              >
                Show all
              </Button>
            </Empty>
          )}
        </aside>

        <div className={cn("@container/detail relative min-h-0 min-w-0 flex-1 flex-col @3xl/library:flex", drilled ? "flex" : "hidden")}>
          <header className="flex h-12 shrink-0 items-center px-2 @3xl/library:hidden">
            <Button variant="ghost" size="sm" onClick={() => setDrilled(false)} className="text-ink-64 hover:text-foreground">
              <ChevronLeftIcon aria-hidden data-icon="inline-start" />
              Prompts
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 @3xl/library:px-8 @3xl/library:pt-4">
            {selected ? (
              <div key={selected.id} className="animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
                <PromptDetail
                  prompt={selected}
                  values={values[selected.id] ?? {}}
                  onValuesChange={(next) => setValues((prev) => ({ ...prev, [selected.id]: next }))}
                  onEdit={() => openEditor(selected.id)}
                  onUse={(text) => {
                    setPrompts((prev) => prev.map((p) => (p.id === selected.id ? { ...p, uses: p.uses + 1 } : p)))
                    if (onUse) onUse(text, selected)
                    else setConversation({ title: selected.title, text })
                  }}
                />
              </div>
            ) : (
              <Empty className="h-full">
                <EmptyHeader>
                  <EmptyTitle>Pick a prompt</EmptyTitle>
                  <EmptyDescription>Or make a new one your team can reuse.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>
        </div>

        {conversation && <PromptConversation {...conversation} container={rootRef} onClose={() => setConversation(null)} />}

        <PromptEditor
          open={editor.open}
          onOpenChange={(open) => setEditor((e) => ({ ...e, open }))}
          prompt={editing}
          categories={categories}
          defaultCategory={category ?? categories[0]}
          onSave={save}
          container={rootRef}
          session={editor.session}
        />
      </Toaster>
    </div>
  )
}

export { PromptLibrary }
export type { PromptLibraryProps }
