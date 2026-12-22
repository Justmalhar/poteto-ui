"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { useReducedMotion } from "motion/react"
import { EllipsisIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants, Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const ACTION_WIDTH = 76

// Travel before a press becomes a swipe.
const SLOP = 8

type SwipeSide = "start" | "end"

type SwipeAction = {
  id: string
  label: string
  icon?: React.ReactNode
  onSelect: () => void
  variant?: "default" | "destructive"
  /** The edge it sits on. "end" shows when the row is swiped left. */
  side?: SwipeSide
}

type SwipeRowProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the row is, such as the title of the chat. Names its menu. */
  label: string
  /** Every action also sits in the menu, so swiping is never the only way. The first on each side runs on a full swipe. */
  actions: [SwipeAction, ...SwipeAction[]]
  /** Set it after an action to replace the row with what happened and an Undo button. Clear it to bring the row back. */
  done?: { label: string; onUndo?: () => void } | null
  defaultOpen?: SwipeSide
  disabled?: boolean
  children: React.ReactNode
}

type GroupValue = {
  menu: MenuPrimitive.Handle<unknown>
  /** Closes the row that was open before. */
  claim: (close: (() => void) | null) => void
}

const SwipeContext = React.createContext<GroupValue | null>(null)

/** Wrap a list of rows. It keeps one row open at a time and gives them one shared menu. */
function SwipeRowGroup({ children }: { children: React.ReactNode }) {
  const [menu] = React.useState(() => MenuPrimitive.createHandle<unknown>())
  const open = React.useRef<(() => void) | null>(null)
  const claim = React.useCallback((close: (() => void) | null) => {
    if (open.current !== close) open.current?.()
    open.current = close
  }, [])
  const value = React.useMemo(() => ({ menu, claim }), [menu, claim])
  return (
    <SwipeContext value={value}>
      {children}
      <DropdownMenu handle={menu}>
        {({ payload }) => (
          <DropdownMenuContent align="end" className="w-48">
            {((payload as SwipeAction[] | undefined) ?? []).map((action) => (
              <DropdownMenuItem key={action.id} variant={action.variant} onClick={action.onSelect}>
                {action.icon}
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        )}
      </DropdownMenu>
    </SwipeContext>
  )
}

function Tray({ side, actions, open, onPick }: { side: SwipeSide; actions: SwipeAction[]; open: boolean; onPick: (action: SwipeAction) => void }) {
  return (
    <div
      data-slot="swipe-row-actions"
      inert={!open}
      style={{ width: `max(0px, calc(var(--swipe) * ${side === "end" ? "-1px" : "1px"}))` }}
      className={cn(
        "absolute inset-y-0 flex overflow-hidden transition-[width] duration-[260ms] ease-out-soft group-data-swiping/swipe:transition-none motion-reduce:transition-none",
        // The first action takes the outer edge, where a full swipe ends.
        side === "end" ? "end-0 flex-row-reverse" : "start-0"
      )}
    >
      {actions.map((action, i) => (
        <button
          key={action.id}
          type="button"
          onClick={() => onPick(action)}
          className={cn(
            "flex min-w-0 basis-0 flex-col items-center justify-center gap-1 overflow-hidden text-caption font-medium whitespace-nowrap outline-none transition-[flex-grow,background-color] duration-[220ms] ease-out-soft focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
            i === 0 ? "grow" : "grow group-data-[stage=full]/swipe:grow-0",
            action.variant === "destructive"
              ? "bg-[color-mix(in_srgb,var(--destructive)_14%,var(--card))] text-destructive-ink active:bg-[color-mix(in_srgb,var(--destructive)_22%,var(--card))]"
              : i === 0
                ? "bg-primary text-primary-foreground [--ring:var(--pt-signal)]"
                : "bg-wash-on text-foreground active:bg-rule"
          )}
        >
          {action.icon}
          {action.label}
        </button>
      ))}
    </div>
  )
}

function SwipeRow(props: SwipeRowProps) {
  const group = React.useContext(SwipeContext)
  if (group) return <SwipeRowBody {...props} group={group} />
  return (
    <SwipeRowGroup>
      <SwipeRow {...props} />
    </SwipeRowGroup>
  )
}

function SwipeRowBody({ label, actions, done, defaultOpen, disabled = false, group, className, style, children, ...props }: SwipeRowProps & { group: GroupValue }) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const undo = React.useRef<HTMLButtonElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const swipe = React.useRef<{ id: number; x: number; y: number; from: number; at: number; time: number; speed: number; width: number; active: boolean } | null>(null)
  const swallowClick = React.useRef(false)
  const ends = actions.filter((action) => action.side !== "start")
  const starts = actions.filter((action) => action.side === "start")
  const restAt = (side: SwipeSide | null) => (side === "end" ? -ends.length : side === "start" ? starts.length : 0) * ACTION_WIDTH
  const [open, setOpen] = React.useState<SwipeSide | null>(defaultOpen ?? null)
  // Only for a fresh node. From there on the offset is written straight to it, once per frame.
  const [initial, setInitial] = React.useState(() => restAt(defaultOpen ?? null))

  const move = (x: number, stage?: string) => {
    root.current?.style.setProperty("--swipe", String(x))
    if (!root.current) return
    if (stage) root.current.dataset.stage = stage
    else delete root.current.dataset.stage
  }
  const [close] = React.useState(() => () => {
    root.current?.style.setProperty("--swipe", "0")
    setOpen(null)
  })
  const settle = (side: SwipeSide | null) => {
    move(restAt(side))
    setOpen(side)
    group.claim(side ? close : null)
  }

  const run = (action: SwipeAction) => {
    setInitial(0)
    settle(null)
    action.onSelect()
  }

  React.useEffect(() => {
    if (defaultOpen) group.claim(close)
  }, [defaultOpen, group, close])

  // The menu and the row are gone once an action is done, so focus goes to Undo, and back again after it.
  const finished = !!done
  const was = React.useRef(finished)
  React.useEffect(() => {
    if (was.current === finished) return
    was.current = finished
    const timer = setTimeout(() => (finished ? undo : trigger).current?.focus({ preventScroll: true }))
    return () => clearTimeout(timer)
  }, [finished])

  const release = (cancelled: boolean) => {
    const state = swipe.current
    swipe.current = null
    if (!state?.active || !root.current) return
    delete root.current.dataset.swiping
    if (cancelled) return settle(open)
    const side: SwipeSide = state.at < 0 ? "end" : "start"
    const list = side === "end" ? ends : starts
    const distance = Math.abs(state.at)
    if (root.current.dataset.stage === "full") {
      const [first] = list
      move(Math.sign(state.at) * state.width, "full")
      setTimeout(() => run(first), reduce ? 0 : 200)
      return
    }
    const outward = Math.sign(state.speed) === Math.sign(state.at)
    const flick = Math.abs(state.speed) > 0.4
    const stays = flick ? outward : distance > (list.length * ACTION_WIDTH) / 2
    settle(list.length > 0 && stays ? side : null)
  }

  if (done) {
    return (
      <div data-slot="swipe-row" data-state="done" className={cn("flex min-h-12 items-center gap-2 ps-4 pe-3", className)} style={style} {...props}>
        <span role="status" className="min-w-0 flex-1 truncate text-ui text-muted-foreground transition-opacity duration-[220ms] starting:opacity-0">
          {done.label}
          <span className="sr-only">: {label}</span>
        </span>
        {done.onUndo && (
          <Button ref={undo} type="button" variant="secondary" size="sm" aria-label={`Undo, ${label}`} onClick={done.onUndo}>
            Undo
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      ref={root}
      data-slot="swipe-row"
      data-state={open ? "open" : "closed"}
      className={cn("group/swipe relative overflow-x-clip", className)}
      style={{ ...style, "--swipe": initial } as React.CSSProperties}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        event.stopPropagation()
        settle(null)
        trigger.current?.focus()
      }}
      {...props}
    >
      {starts.length > 0 && <Tray side="start" actions={starts} open={open === "start"} onPick={run} />}
      {ends.length > 0 && <Tray side="end" actions={ends} open={open === "end"} onPick={run} />}
      <div
        data-slot="swipe-row-content"
        className="relative flex translate-x-[calc(var(--swipe)*1px)] touch-pan-y items-center bg-card transition-[translate] duration-[260ms] ease-out-soft group-data-swiping/swipe:transition-none group-data-swiping/swipe:select-none motion-reduce:transition-none"
        onPointerDown={(event) => {
          swallowClick.current = false
          if (disabled || event.button !== 0 || !root.current) return
          swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, from: restAt(open), at: restAt(open), time: event.timeStamp, speed: 0, width: root.current.offsetWidth, active: false }
        }}
        onPointerMove={(event) => {
          const state = swipe.current
          if (!state || state.id !== event.pointerId) return
          const dx = event.clientX - state.x
          if (!state.active) {
            const dy = event.clientY - state.y
            if (Math.hypot(dx, dy) < SLOP) return
            // An up and down move belongs to the page.
            if (Math.abs(dy) >= Math.abs(dx)) {
              swipe.current = null
              return
            }
            state.active = true
            state.x = event.clientX
            swallowClick.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
            window.getSelection()?.removeAllRanges()
            if (root.current) root.current.dataset.swiping = ""
            return
          }
          let at = state.from + dx
          // A side without actions gives a little, then holds.
          if ((at < 0 && !ends.length) || (at > 0 && !starts.length)) at = Math.sign(at) * Math.min(16, Math.abs(at) / 5)
          at = Math.max(-state.width, Math.min(state.width, at))
          const elapsed = Math.max(1, event.timeStamp - state.time)
          state.speed = (at - state.at) / elapsed
          state.time = event.timeStamp
          state.at = at
          const resting = (at < 0 ? ends : starts).length * ACTION_WIDTH
          const full = resting > 0 && Math.abs(at) > Math.max(state.width * 0.6, resting + 32)
          move(at, full ? "full" : Math.abs(at) < resting ? "peek" : "open")
        }}
        onPointerUp={() => release(false)}
        onPointerCancel={() => release(true)}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // The click that ends a swipe is not a press. A press on an open row only closes it.
          if (!swallowClick.current && !open) return
          event.preventDefault()
          event.stopPropagation()
          if (!swallowClick.current) settle(null)
          swallowClick.current = false
        }}
      >
        <div className="min-w-0 flex-1">{children}</div>
        <DropdownMenuTrigger
          ref={trigger}
          handle={group.menu}
          payload={actions}
          disabled={disabled}
          aria-label={`Actions for ${label}`}
          className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "me-2 text-ink-3 hover:text-foreground pointer-coarse:me-0 pointer-coarse:size-11")}
        >
          <EllipsisIcon aria-hidden />
        </DropdownMenuTrigger>
      </div>
    </div>
  )
}

export { SwipeRow, SwipeRowGroup }
export type { SwipeAction, SwipeRowProps, SwipeSide }
