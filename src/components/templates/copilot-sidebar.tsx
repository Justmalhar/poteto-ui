"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { TemplateDialogPopup } from "@/components/templates/template-dialog-popup"
import { useNarrow } from "@/components/templates/use-narrow"
import { DOC, copilotReply, type Block, type Change } from "@/components/templates/copilot-sidebar-data"
import { CopilotSidebarDoc } from "@/components/templates/copilot-sidebar-doc"
import { CopilotSidebarPane } from "@/components/templates/copilot-sidebar-pane"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type CopilotSidebarProps = React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  defaultSelectedId?: string
}

function CopilotSidebar({ defaultOpen = true, defaultSelectedId, className, ...props }: CopilotSidebarProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const narrow = useNarrow(rootRef, 720)
  // Docked and sheet open states are separate, so a narrow frame never lands with the sheet covering the document.
  const [docked, setDocked] = React.useState(defaultOpen)
  const [sheet, setSheet] = React.useState(false)
  const open = narrow ? sheet : docked
  const setOpen = narrow ? setSheet : setDocked
  const [blocks, setBlocks] = React.useState<Block[]>(DOC)
  const [selectedId, setSelectedId] = React.useState(defaultSelectedId)
  const [changedId, setChangedId] = React.useState<string>()
  // What each applied reply replaced, so Undo restores exactly that change and leaves later edits alone.
  const [undo, setUndo] = React.useState<Record<string, string>>({})
  const chat = useStreamedChat<Change>(copilotReply)

  const paragraphs = blocks.filter((block) => block.kind === "paragraph")
  const selected = paragraphs.find((block) => block.id === selectedId)
  const selectedIndex = selected ? paragraphs.indexOf(selected) + 1 : 0

  const refocus = React.useRef(false)
  const [focusComposer, setFocusComposer] = React.useState(false)
  const close = () => {
    refocus.current = !narrow
    setOpen(false)
  }
  const show = () => {
    setFocusComposer(true)
    setOpen(true)
  }

  // The toggle remounts or leaves the inert host when the pane closes, so focus it after that render.
  React.useEffect(() => {
    if (open || !refocus.current) return
    refocus.current = false
    toggleRef.current?.focus()
  }, [open])

  const apply = (turnId: string, change: Change) => {
    if (change.kind === "replace") {
      const previous = blocks.find((block) => block.id === change.blockId)?.text ?? ""
      setBlocks((prev) => prev.map((block) => (block.id === change.blockId ? { ...block, text: change.text } : block)))
      setUndo((prev) => ({ ...prev, [turnId]: previous }))
      setChangedId(change.blockId)
    } else {
      setBlocks((prev) => {
        if (prev.some((block) => block.id === change.block.id)) return prev
        const at = prev.findIndex((block) => block.id === change.afterId) + 1
        return [...prev.slice(0, at), change.block, ...prev.slice(at)]
      })
      setUndo((prev) => ({ ...prev, [turnId]: "" }))
      setChangedId(change.block.id)
    }
  }

  // A later reply may have rewritten the same paragraph; restoring then would clobber that newer text.
  const undoable = (turnId: string) => {
    const change = chat.turns.find((turn) => turn.id === turnId)?.payload
    if (!change || !(turnId in undo)) return false
    return change.kind !== "replace" || blocks.find((block) => block.id === change.blockId)?.text === change.text
  }

  const revert = (turnId: string) => {
    const change = chat.turns.find((turn) => turn.id === turnId)?.payload
    if (!change || !undoable(turnId)) return
    if (change.kind === "replace") {
      setBlocks((prev) => prev.map((block) => (block.id === change.blockId ? { ...block, text: undo[turnId] } : block)))
      setChangedId(change.blockId)
    } else {
      setBlocks((prev) => prev.filter((block) => block.id !== change.block.id))
      if (selectedId === change.block.id) setSelectedId(undefined)
    }
    setUndo(({ [turnId]: _, ...rest }) => rest)
  }

  const pane = (
    <CopilotSidebarPane
      chat={chat}
      autoFocus={focusComposer}
      selected={selected}
      selectedIndex={selectedIndex}
      applied={Object.fromEntries(Object.keys(undo).map((id) => [id, true]))}
      undoable={undoable}
      onSend={(text) => {
        setFocusComposer(true)
        chat.send(text, selected?.id)
      }}
      onClearSelection={() => setSelectedId(undefined)}
      onApply={apply}
      onUndo={revert}
      onNewChat={() => chat.load([])}
      onClose={close}
    />
  )

  const doc = (
    <CopilotSidebarDoc
      blocks={blocks}
      selectedId={selectedId}
      changedId={changedId}
      onSelect={setSelectedId}
      paneOpen={open}
      onTogglePane={() => (open ? close() : show())}
      toggleRef={toggleRef}
      inert={narrow && open}
    />
  )

  return (
    <div
      ref={rootRef}
      data-slot="copilot-sidebar"
      data-state={open ? "open" : "closed"}
      className={cn("@container relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)}
      {...props}
    >
      {open && !narrow ? (
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="62%" minSize="40%">
            {doc}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="38%" minSize="28%" maxSize="55%">
            <aside aria-label="Copilot" className="h-full">
              {pane}
            </aside>
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        doc
      )}

      <Dialog.Root
        open={open && narrow}
        onOpenChange={(next, details) => {
          if (details.event.defaultPrevented) details.cancel()
          else setSheet(next)
        }}
        modal="trap-focus"
        disablePointerDismissal
      >
        <Dialog.Portal keepMounted container={rootRef}>
          <AnimatePresence>
            {open && narrow && (
              <motion.div
                key="sheet"
                className="absolute inset-0 z-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                transition={{ duration: 0.22 }}
              >
                <div aria-hidden onClick={close} className="absolute inset-0 bg-black/32" />
                <TemplateDialogPopup
                  render={
                    <motion.aside
                      initial={reduce ? false : { x: "105%" }}
                      animate={{ x: 0 }}
                      exit={reduce ? undefined : { x: "105%", transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
                      transition={SNAPPY}
                    />
                  }
                  initialFocus={false}
                  finalFocus={toggleRef}
                  aria-modal
                  aria-label="Copilot"
                  className="absolute inset-y-2 right-2 flex w-[min(400px,calc(100%-1rem))] flex-col overflow-hidden rounded-xl bg-popover [--card:var(--popover)] shadow-float"
                >
                  {pane}
                </TemplateDialogPopup>
              </motion.div>
            )}
          </AnimatePresence>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}

export { CopilotSidebar }
export type { CopilotSidebarProps }
