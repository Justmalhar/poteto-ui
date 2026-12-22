"use client"

import * as React from "react"
import { motion, MotionConfig, Reorder, useDragControls } from "motion/react"
import { CornerDownRightIcon, EllipsisIcon, GripVerticalIcon, PencilIcon, RotateCcwIcon, Trash2Icon, WifiOffIcon, ZapIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"
import { RunCard, RunCardHead, RunConfirm, RunRow, SNAPPY, count, type RunCardProps } from "@/components/ai/run-card"

type QueuedMessageStatus = "queued" | "steering" | "interrupting" | "delivered" | "failed"

type QueuedMessage = {
  id: string
  text: string
  status?: QueuedMessageStatus
  /** Where the agent read it, such as "step 4, Check the totals". */
  step?: string
  /** Why it was not delivered. */
  error?: string
}

/** queue: after the run. steer: at the next step. interrupt: stop the current step and read it now. */
type QueueDelivery = "queue" | "steer" | "interrupt"

type QueueRun = "running" | "stopped" | "failed" | "offline"

type MessageQueueProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  items: QueuedMessage[]
  run?: QueueRun
  /** Reorder, edit and remove all arrive here as the next list. */
  onItemsChange: (items: QueuedMessage[]) => void
  onDeliver: (id: string, delivery: QueueDelivery) => void
  /** Run ended with messages left: send them all in order. */
  onSendAll?: () => void
  /** Run ended with messages left: drop them all. */
  onDiscardAll?: () => void
  /** Waiting messages shown before the rest fold. */
  maxVisible?: number
}

const statusOf = (item: QueuedMessage) => item.status ?? "queued"

type QueuedRowProps = {
  item: QueuedMessage
  index: number
  total: number
  live: boolean
  editing: boolean
  onEdit: (on: boolean) => void
  onChange: (text: string) => void
  onMove: (to: number) => void
  onRemove: () => void
  onDeliver: (delivery: QueueDelivery) => void
}

function QueuedRow({ item, index, total, live, editing, onEdit, onChange, onMove, onRemove, onDeliver }: QueuedRowProps) {
  const controls = useDragControls()
  const [dragging, setDragging] = React.useState(false)
  const [draft, setDraft] = React.useState(item.text)
  const textRef = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)

  React.useEffect(() => {
    if (editing || !refocus.current) return
    refocus.current = false
    textRef.current?.focus()
  }, [editing])

  const edit = () => {
    setDraft(item.text)
    onEdit(true)
  }
  const finish = (save: boolean) => {
    const next = draft.trim()
    if (save && next && next !== item.text) onChange(next)
    refocus.current = true
    onEdit(false)
  }

  return (
    <Reorder.Item
      value={item.id}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      transition={SNAPPY}
      data-dragging={dragging || undefined}
      className="relative rounded-sm bg-card transition-shadow duration-[160ms] data-dragging:z-10 data-dragging:shadow-float"
    >
      {editing ? (
        <div className="flex flex-col gap-2 rounded-sm bg-wash-faint p-2">
          <Textarea
            autoFocus
            value={draft}
            aria-label="Edit queued message"
            onChange={(event) => setDraft(event.target.value)}
            onFocus={(event) => event.currentTarget.setSelectionRange(event.currentTarget.value.length, event.currentTarget.value.length)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                finish(true)
              } else if (event.key === "Escape") {
                event.preventDefault()
                finish(false)
              }
            }}
            className="max-h-40 min-h-0 rounded-xs bg-card md:text-ui"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => finish(false)}>
              Cancel
            </Button>
            <Button size="sm" disabled={!draft.trim()} onClick={() => finish(true)}>
              Save
            </Button>
          </div>
        </div>
      ) : (
        <RunRow
          icon={
            <button
              type="button"
              aria-label={`Move "${item.text}", position ${index + 1} of ${total}. Use the arrow keys.`}
              onPointerDown={(event) => {
                event.preventDefault()
                controls.start(event)
              }}
              onKeyDown={(event) => {
                const to = event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : -1
                if (to < 0 || to >= total) return
                event.preventDefault()
                onMove(to)
              }}
              className="hit-area grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-xs text-ink-3 outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:shadow-focus active:cursor-grabbing"
            >
              <GripVerticalIcon aria-hidden className="size-4" />
            </button>
          }
          title={
            <button
              ref={textRef}
              type="button"
              aria-label={`Edit "${item.text}"`}
              onClick={edit}
              className="-mx-1.5 block w-[calc(100%+0.75rem)] rounded-xs px-1.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus"
            >
              <span className="line-clamp-2">{item.text}</span>
            </button>
          }
          actions={
            <>
              {live && (
                <Button variant="ghost" size="sm" aria-label={`Send at the next step: "${item.text}"`} onClick={() => onDeliver("steer")} className="px-2 @sm:pr-3 @sm:pl-2.5">
                  <CornerDownRightIcon aria-hidden />
                  <span className="hidden @sm:inline">Next step</span>
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for "${item.text}"`} />}>
                  <EllipsisIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={edit}>
                    <PencilIcon />
                    Edit
                  </DropdownMenuItem>
                  {live && (
                    <DropdownMenuItem onClick={() => onDeliver("interrupt")}>
                      <ZapIcon />
                      Interrupt and send now
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={onRemove}>
                    <Trash2Icon />
                    Remove
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          }
        />
      )}
    </Reorder.Item>
  )
}

function SentRow({ item, onDeliver, onRemove }: { item: QueuedMessage; onDeliver: (delivery: QueueDelivery) => void; onRemove: () => void }) {
  const status = statusOf(item)
  switch (status) {
    case "queued":
      return null
    case "delivered":
      return (
        <RunRow
          icon={<StatusIcon aria-hidden status="done" />}
          title={<span className="text-muted-foreground">{item.text}</span>}
          detail={item.step ? `Read at ${item.step}` : "Read by the agent"}
        />
      )
    case "steering":
      return (
        <RunRow
          icon={<CornerDownRightIcon aria-hidden className="size-4 text-ink-3" />}
          title={item.text}
          detail="The agent reads this when the current step ends"
          actions={
            <Button variant="ghost" size="sm" aria-label={`Back to the queue: "${item.text}"`} onClick={() => onDeliver("queue")}>
              Send later
            </Button>
          }
        />
      )
    case "interrupting":
      return <RunRow icon={<StatusIcon aria-hidden status="running" />} title={item.text} detail="Stopping the current step to read this" />
    case "failed":
      return (
        <RunRow
          icon={<StatusIcon aria-hidden status="failed" />}
          title={item.text}
          detail={`Not delivered. ${item.error ?? "The agent never received it."}`}
          actions={
            <>
              <Button variant="secondary" size="sm" aria-label={`Retry "${item.text}"`} onClick={() => onDeliver("steer")}>
                <RotateCcwIcon data-icon="inline-start" aria-hidden />
                Retry
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label={`Remove "${item.text}"`} onClick={onRemove}>
                <Trash2Icon />
              </Button>
            </>
          }
        />
      )
  }
}

function headOf(run: QueueRun, waiting: number, moving: number, failed: number) {
  const left = count(waiting, "message")
  if (run === "offline") {
    return { icon: <WifiOffIcon aria-hidden className="size-4 text-ink-3" />, title: `${left} waiting for a connection`, detail: "Saved here. They send in order once you are back online." }
  }
  if (run !== "running" && waiting > 0) {
    return {
      icon: <StatusIcon aria-hidden status={run === "failed" ? "failed" : "waiting"} />,
      title: `The run ${run === "failed" ? "failed" : "stopped"} with ${left} waiting`,
      detail: "None of them were sent. Choose what happens to them.",
    }
  }
  if (waiting > 0) return { icon: <StatusIcon aria-hidden status="queued" />, title: `${left} queued`, detail: "They send in order when this run ends." }
  if (moving > 0) return { icon: <StatusIcon aria-hidden status="running" />, title: `${count(moving, "message")} on the way`, detail: undefined }
  if (failed > 0) return { icon: <StatusIcon aria-hidden status="failed" />, title: `${count(failed, "message")} not delivered`, detail: undefined }
  return { icon: <StatusIcon aria-hidden status="done" />, title: "Every message was read", detail: undefined }
}

function MessageQueue({ items, run = "running", onItemsChange, onDeliver, onSendAll, onDiscardAll, maxVisible = 5, className, ...props }: MessageQueueProps) {
  const [editing, setEditing] = React.useState<string | null>(null)
  const [unfolded, setUnfolded] = React.useState(false)
  const [moved, setMoved] = React.useState("")

  const waiting = items.filter((item) => statusOf(item) === "queued")
  const sent = items.filter((item) => statusOf(item) !== "queued")
  const moving = sent.filter((item) => item.status === "steering" || item.status === "interrupting").length
  const failed = sent.filter((item) => item.status === "failed")
  const lastRead = sent.findLast((item) => item.status === "delivered")
  const shown = unfolded ? waiting : waiting.slice(0, maxVisible)
  const folded = waiting.length - shown.length
  const head = headOf(run, waiting.length, moving, failed.length)
  const ended = (run === "stopped" || run === "failed") && waiting.length > 0

  const setWaiting = (next: QueuedMessage[]) => onItemsChange([...sent, ...next])
  const reorder = (ids: string[]) => {
    const byId = new Map(waiting.map((item) => [item.id, item]))
    setWaiting([...ids.flatMap((id) => byId.get(id) ?? []), ...waiting.slice(shown.length)])
  }
  const move = (from: number, to: number) => {
    const next = waiting.slice()
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    setWaiting(next)
    setMoved(`Moved to position ${to + 1} of ${waiting.length}`)
  }
  const remove = (id: string) => onItemsChange(items.filter((item) => item.id !== id))

  if (items.length === 0) return null

  const announce = ended ? head.title : failed.length > 0 ? `Not delivered: ${failed[failed.length - 1].text}` : lastRead ? `The agent read "${lastRead.text}"` : ""

  return (
    <MotionConfig reducedMotion="user">
      <RunCard data-slot="message-queue" data-run={run} aria-label="Message queue" announce={announce} className={className} {...props}>
        <p aria-live="polite" className="sr-only">
          {moved}
        </p>
        <RunCardHead icon={head.icon} title={head.title} detail={head.detail} />
        {sent.length > 0 && (
          <ul className="flex flex-col">
            {sent.map((item) => (
              <motion.li key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={SNAPPY}>
                <SentRow item={item} onDeliver={(delivery) => onDeliver(item.id, delivery)} onRemove={() => remove(item.id)} />
              </motion.li>
            ))}
          </ul>
        )}
        {shown.length > 0 && (
          <Reorder.Group axis="y" values={shown.map((item) => item.id)} onReorder={reorder} className="flex flex-col">
            {shown.map((item, index) => (
              <QueuedRow
                key={item.id}
                item={item}
                index={index}
                total={shown.length}
                live={run === "running"}
                editing={editing === item.id}
                onEdit={(on) => setEditing(on ? item.id : null)}
                onChange={(text) => onItemsChange(items.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)))}
                onMove={(to) => move(index, to)}
                onRemove={() => remove(item.id)}
                onDeliver={(delivery) => onDeliver(item.id, delivery)}
              />
            ))}
          </Reorder.Group>
        )}
        {waiting.length > maxVisible && (
          <Button variant="ghost" size="sm" aria-expanded={unfolded} onClick={() => setUnfolded(!unfolded)} className="ml-6 self-start text-muted-foreground aria-expanded:bg-transparent aria-expanded:hover:bg-wash">
            {unfolded ? "Show fewer" : `Show ${folded} more`}
          </Button>
        )}
        {ended && onDiscardAll && (
          <RunConfirm
            label="Discard"
            question={`Discard ${count(waiting.length, "message")}? This cannot be undone.`}
            keepLabel="Keep them"
            confirmLabel="Discard"
            onConfirm={onDiscardAll}
          >
            {onSendAll && (
              <Button size="sm" onClick={onSendAll}>
                {waiting.length === 1 ? "Send it now" : `Send all ${waiting.length}`}
              </Button>
            )}
          </RunConfirm>
        )}
      </RunCard>
    </MotionConfig>
  )
}

export { MessageQueue }
export type { MessageQueueProps, QueuedMessage, QueuedMessageStatus, QueueDelivery, QueueRun }
