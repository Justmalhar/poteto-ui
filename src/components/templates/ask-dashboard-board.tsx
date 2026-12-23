"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowLeftIcon, ArrowRightIcon, CodeXmlIcon, Columns2Icon, EllipsisIcon, GripVerticalIcon, MessageCircleQuestionIcon, RectangleHorizontalIcon, RefreshCwIcon, Trash2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { StatusIcon } from "@/components/ui/status-icon"
import { AskAssumptions, AskFacts, AskSql } from "@/components/templates/ask-dashboard-basis"
import { moveTile, type AskTile } from "@/components/templates/ask-dashboard-data"
import { AskAnswerView } from "@/components/templates/ask-dashboard-turn"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const titleOf = (tile: AskTile) => tile.answer.data.title

type AskTileActions = {
  onRefresh?: (ids: string[]) => void
  onRunQuery?: (id: string, sql: string) => void
  onCorrect?: (id: string, assumption: string, value: string) => void
}

type TileProps = AskTileActions & {
  tile: AskTile
  index: number
  count: number
  offline?: boolean
  grip: React.ComponentProps<"button">
  /** Id of the text that says how to move a tile. */
  gripHint: string
  onMove?: (to: number) => void
  onWide?: () => void
  onRemove?: () => void
  onAskAbout: () => void
}

function Tile({ tile, index, count, offline, grip, gripHint, onMove, onWide, onRemove, onAskAbout, onRefresh, onRunQuery, onCorrect }: TileProps) {
  const sqlId = React.useId()
  const [open, setOpen] = React.useState(false)
  const title = titleOf(tile)
  const refreshing = tile.status === "refreshing"
  const old = tile.status === "stale" || tile.status === "failed"
  return (
    <AskAnswerView
      answer={tile.answer}
      className="h-full [&>[data-slot=answer-card-footer]]:mt-auto"
      actions={
        <div className="flex min-w-0 basis-full flex-col gap-3">
          {tile.status === "failed" && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint py-2 pr-2 pl-3">
              <StatusIcon aria-hidden status="failed" className="size-4 shrink-0" />
              <p role="status" className="min-w-0 flex-1 basis-40 text-ui font-medium text-pretty">
                {tile.reason ?? "The last refresh failed."} These are the last good numbers.
              </p>
              {onRefresh && (
                <Button variant="secondary" size="sm" className="ms-auto" disabled={offline} onClick={() => onRefresh([tile.id])}>
                  Try again
                </Button>
              )}
            </div>
          )}
          <div className="flex min-w-0 items-center gap-0.5">
            <p className="me-auto flex min-w-0 items-center gap-1.5 text-caption font-medium text-muted-foreground tabular-nums">
              {old && <StatusIcon aria-hidden status="warning" className="size-3.5 shrink-0" />}
              <span className="truncate">{refreshing ? "Refreshing" : tile.updated}</span>
            </p>
            {onRefresh && (
              <Button variant="ghost" size="icon-sm" aria-label={`Refresh ${title}`} focusableWhenDisabled disabled={offline} loading={refreshing} onClick={() => onRefresh([tile.id])} className="text-ink-3 hover:text-foreground">
                <RefreshCwIcon aria-hidden />
              </Button>
            )}
            <Button variant="ghost" size="icon-sm" aria-label={`How ${title} was counted`} aria-expanded={open} aria-controls={sqlId} onClick={() => setOpen((value) => !value)} className="text-ink-3 hover:text-foreground">
              <CodeXmlIcon aria-hidden />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`More for ${title}`} className="text-ink-3 hover:text-foreground">
                    <EllipsisIcon aria-hidden />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={onAskAbout}>
                  <MessageCircleQuestionIcon aria-hidden />
                  Ask about this
                </DropdownMenuItem>
                {onWide && (
                  <DropdownMenuItem onClick={onWide}>
                    {tile.wide ? <Columns2Icon aria-hidden /> : <RectangleHorizontalIcon aria-hidden />}
                    {tile.wide ? "Make half width" : "Make full width"}
                  </DropdownMenuItem>
                )}
                {onMove && (
                  <>
                    <DropdownMenuItem disabled={index === 0} onClick={() => onMove(index - 1)}>
                      <ArrowLeftIcon aria-hidden />
                      Move earlier
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={index === count - 1} onClick={() => onMove(index + 1)}>
                      <ArrowRightIcon aria-hidden />
                      Move later
                    </DropdownMenuItem>
                  </>
                )}
                {onRemove && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={onRemove}>
                      <Trash2Icon aria-hidden />
                      Remove
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            {onMove && count > 1 && (
              <Button variant="ghost" size="icon-sm" aria-label={`Move ${title}, position ${index + 1} of ${count}`} aria-describedby={gripHint} className="cursor-grab touch-none text-ink-3 hover:text-foreground active:cursor-grabbing" {...grip}>
                <GripVerticalIcon aria-hidden />
              </Button>
            )}
          </div>
          {open && (
            <div id={sqlId} className="flex min-w-0 flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-[220ms]">
              <p className="text-ui font-normal text-pretty">
                <span className="text-muted-foreground">You asked: </span>
                {tile.question}
              </p>
              <AskFacts query={tile.query} />
              <AskAssumptions items={tile.assumptions ?? []} disabled={refreshing || offline} onChange={onCorrect && ((assumption, value) => onCorrect(tile.id, assumption, value))} />
              <AskSql open sql={tile.query.sql} busy={refreshing || offline} onRun={onRunQuery && ((sql) => onRunQuery(tile.id, sql))} />
            </div>
          )}
        </div>
      }
    />
  )
}

type AskBoardProps = AskTileActions & {
  tiles: AskTile[]
  offline?: boolean
  onTilesChange?: (tiles: AskTile[]) => void
  onRemove?: (tile: AskTile, index: number) => void
  onAskAbout: (tile: AskTile) => void
}

function AskBoard({ tiles, offline, onTilesChange, onRemove, onAskAbout, ...actions }: AskBoardProps) {
  const reduce = useReducedMotion()
  const gripHint = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const [drag, setDrag] = React.useState<{ id: string; over: string } | null>(null)
  const [news, setNews] = React.useState("")

  const move = (id: string, to: number) => {
    const next = moveTile(tiles, id, to)
    const place = next.findIndex((tile) => tile.id === id)
    if (place === tiles.findIndex((tile) => tile.id === id)) return
    setNews(`${titleOf(next[place])} moved to position ${place + 1} of ${next.length}`)
    onTilesChange?.(next)
  }

  const tileAt = (x: number, y: number) =>
    Array.from(list.current?.children ?? []).find((node) => {
      const box = node.getBoundingClientRect()
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
    }) as HTMLElement | undefined

  const gripFor = (tile: AskTile, index: number): React.ComponentProps<"button"> => ({
    onPointerDown: (event) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      setDrag({ id: tile.id, over: tile.id })
    },
    onPointerMove: (event) => {
      if (!drag) return
      const over = tileAt(event.clientX, event.clientY)?.dataset.tile
      if (over && over !== drag.over) setDrag({ ...drag, over })
    },
    onPointerUp: () => {
      if (drag && drag.over !== drag.id) move(drag.id, tiles.findIndex((entry) => entry.id === drag.over))
      setDrag(null)
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (event) => {
      const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
      if (event.key === "Escape" && drag) setDrag(null)
      if (!by) return
      event.preventDefault()
      move(tile.id, index + by)
    },
  })

  return (
    <div className="@container/board w-full">
      <p id={gripHint} className="sr-only">
        Drag, or press an arrow key to move
      </p>
      <p role="status" className="sr-only">
        {news}
      </p>
      <ul ref={list} className="grid grid-cols-1 gap-3 @xl/board:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {tiles.map((tile, index) => (
            <motion.li
              key={tile.id}
              data-tile={tile.id}
              layout="position"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={reduce ? { duration: 0 } : SNAPPY}
              className={cn("min-w-0 rounded-lg", tile.wide && "@xl/board:col-span-2")}
            >
              <div className={cn("h-full rounded-lg transition-[opacity,box-shadow] duration-[160ms] motion-reduce:transition-none", drag?.id === tile.id && "opacity-50", drag && drag.over === tile.id && drag.id !== tile.id && "shadow-focus")}>
                <Tile
                  tile={tile}
                  index={index}
                  count={tiles.length}
                  offline={offline}
                  grip={gripFor(tile, index)}
                  gripHint={gripHint}
                  onMove={onTilesChange && ((to) => move(tile.id, to))}
                  onWide={onTilesChange && (() => onTilesChange(tiles.map((entry) => (entry.id === tile.id ? { ...entry, wide: !entry.wide } : entry))))}
                  onRemove={onRemove && (() => onRemove(tile, index))}
                  onAskAbout={() => onAskAbout(tile)}
                  {...actions}
                />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}

export { AskBoard, titleOf }
export type { AskTileActions }
