"use client"

import * as React from "react"
import { ChevronsLeftRightIcon, ChevronsUpDownIcon, HandIcon, ImageOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { LabelSwap } from "@/components/ui/label-swap"
import { Spinner } from "@/components/ui/spinner"

type CompareImage = {
  /** Leave it out while this version is still being made. */
  src?: string
  alt: string
  /** The short name on the picture, such as Original or the name of a model. */
  label: string
}

type ImageCompareProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** On the left, or on top. */
  before: CompareImage
  /** On the right, or below. */
  after: CompareImage
  /** "slide" puts a divider over the pictures. "flip" shows the after picture, and the before one while you hold. */
  mode?: "slide" | "flip"
  orientation?: "horizontal" | "vertical"
  /** Width divided by height. Reserves the space, and crops a version that has another shape. */
  ratio?: number
  /** How much of the before picture shows, 0 to 100. */
  position?: number
  defaultPosition?: number
  onPositionChange?: (position: number) => void
}

const HOLD = 300
const MIDDLE = "top-1/2 left-1/2 -translate-1/2"
const pill = "glass pointer-events-none absolute flex h-7 max-w-[calc(50%-1rem)] items-center rounded-full px-3 text-caption font-medium text-foreground shadow-ring"

function Version({ image, spot, className, style }: { image: CompareImage; spot: string; className?: string; style?: React.CSSProperties }) {
  // Remembers which address failed, so a new one gets its own try.
  const [failed, setFailed] = React.useState<string>()
  const ready = image.src && failed !== image.src
  return (
    <div className={cn("absolute inset-0 bg-card", className)} style={style}>
      {ready ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.src}
          alt={image.alt}
          draggable={false}
          // A picture in the server's HTML can fail before React is listening.
          ref={(element) => { if (element?.complete && !element.naturalWidth) setFailed(image.src) }}
          onError={() => setFailed(image.src)}
          className="size-full object-cover"
        />
      ) : (
        <div className="grid size-full place-items-center bg-track">
          {image.src && (
            <span className={cn("absolute flex items-center gap-2 text-ui font-medium whitespace-nowrap text-ink-64", spot)}>
              <ImageOffIcon aria-hidden className="size-4" />
              Did not load
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function Missing({ image, className }: { image: CompareImage; className?: string }) {
  if (image.src) return null
  return (
    <span className={cn("glass pointer-events-none absolute flex h-8 items-center gap-2 rounded-full px-3 text-ui font-medium whitespace-nowrap shadow-ring", className)}>
      <Spinner aria-hidden role="presentation" />
      Being made
    </span>
  )
}

function ImageCompare({ before, after, mode = "slide", orientation = "horizontal", ratio = 4 / 3, position, defaultPosition = 50, onPositionChange, className, style, ...props }: ImageCompareProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const [state, setState] = React.useState(defaultPosition)
  const [dragging, setDragging] = React.useState(false)
  const at = Math.min(100, Math.max(0, position ?? state))
  const vertical = orientation === "vertical"

  // Percent of the way across at which the divider reaches each label.
  const [reach, setReach] = React.useState<[number, number]>([18, 82])
  React.useEffect(() => {
    const element = root.current
    if (!element || mode !== "slide") return
    const observer = new ResizeObserver(() => {
      const labels = [...element.querySelectorAll<HTMLElement>("[data-compare-label]")]
      if (labels.length < 2) return
      const length = vertical ? element.clientHeight : element.clientWidth
      const [first, last] = labels
      const near = vertical ? first.offsetTop + first.offsetHeight : first.offsetLeft + first.offsetWidth
      const far = vertical ? last.offsetTop : last.offsetLeft
      setReach([((near + 6) / length) * 100, ((far - 6) / length) * 100])
    })
    observer.observe(element)
    for (const label of element.querySelectorAll("[data-compare-label]")) observer.observe(label)
    return () => observer.disconnect()
  }, [mode, vertical])

  const move = (next: number) => {
    const value = Math.round(Math.min(100, Math.max(0, next)) * 10) / 10
    setState(value)
    if (value !== at) onPositionChange?.(value)
  }
  const moveTo = (event: React.PointerEvent) => {
    const box = root.current!.getBoundingClientRect()
    move(vertical ? ((event.clientY - box.top) / box.height) * 100 : ((event.clientX - box.left) / box.width) * 100)
  }

  const box = "relative isolate w-full overflow-hidden rounded-lg bg-card outline-none select-none [-webkit-touch-callout:none]"
  if (mode === "flip") return <Flip before={before} after={after} className={cn(box, className)} style={{ aspectRatio: ratio, ...style }} {...props} />

  // The middle of each half, for what a picture says when there is nothing to show.
  const spots = vertical ? ["top-1/4 left-1/2 -translate-1/2", "top-3/4 left-1/2 -translate-1/2"] : ["top-1/2 left-1/4 -translate-1/2", "top-1/2 left-3/4 -translate-1/2"]
  const Grip = vertical ? ChevronsUpDownIcon : ChevronsLeftRightIcon
  const settle = dragging ? "" : "duration-[160ms] ease-out-soft motion-reduce:transition-none"

  return (
    <div
      ref={root}
      data-slot="image-compare"
      data-orientation={orientation}
      dir="ltr"
      className={cn(box, vertical ? "cursor-ns-resize" : "cursor-ew-resize", "touch-pan-y", className)}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
      onPointerDown={(event) => {
        props.onPointerDown?.(event)
        if (event.button !== 0 || event.defaultPrevented) return
        const grip = (event.target as Element).closest("[role=slider]")
        const touch = event.pointerType === "touch"
        // A finger that lands on the picture may be scrolling the page, so there the divider waits for a sideways move.
        if (touch && vertical && !grip) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
        if (!touch && !grip) moveTo(event)
      }}
      onPointerMove={(event) => {
        props.onPointerMove?.(event)
        if (dragging && event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event)
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event)
        if (dragging && event.pointerType === "touch") moveTo(event)
        setDragging(false)
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event)
        setDragging(false)
      }}
    >
      <Version image={after} spot={spots[1]} />
      <Version
        image={before}
        spot={spots[0]}
        className={cn("transition-[clip-path]", settle, dragging && "transition-none")}
        style={{ clipPath: vertical ? `inset(0 0 ${100 - at}% 0)` : `inset(0 ${100 - at}% 0 0)` }}
      />
      <Missing image={before} className={spots[0]} />
      <Missing image={after} className={spots[1]} />

      {[before, after].map((image, i) => {
        const covered = i === 0 ? at < reach[0] : at > reach[1]
        return (
          <span
            key={i}
            data-compare-label
            data-covered={covered || undefined}
            className={cn(pill, "transition-opacity duration-[160ms] data-covered:opacity-0", i === 0 ? "top-3 left-3" : vertical ? "bottom-3 left-3" : "top-3 right-3")}
          >
            <span className="truncate">{image.label}</span>
          </span>
        )
      })}

      <div
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${before.label} with ${after.label}`}
        aria-orientation={orientation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(at)}
        aria-valuetext={`${before.label} ${Math.round(at)}%, ${after.label} ${100 - Math.round(at)}%`}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 10 : 2
          const next = { ArrowLeft: at - step, ArrowRight: at + step, ArrowUp: at + (vertical ? -step : step), ArrowDown: at + (vertical ? step : -step), PageUp: at + 10, PageDown: at - 10, Home: 0, End: 100 }[event.key]
          if (next === undefined) return
          event.preventDefault()
          move(next)
        }}
        style={{ [vertical ? "top" : "left"]: `${at}%` }}
        className={cn(
          "group/grip absolute flex touch-none items-center justify-center outline-none",
          vertical ? "inset-x-0 h-11 -translate-y-1/2 cursor-ns-resize transition-[top]" : "inset-y-0 w-11 -translate-x-1/2 cursor-ew-resize transition-[left]",
          settle,
          dragging && "transition-none"
        )}
      >
        <span aria-hidden className={cn("absolute bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)]", vertical ? "inset-x-0 h-0.5" : "inset-y-0 w-0.5")} />
        <span
          aria-hidden
          className={cn(
            "relative grid size-9 place-items-center rounded-full bg-white text-black shadow-[0_0_0_1px_rgb(0_0_0/0.12)] transition-[scale,box-shadow] duration-[160ms] ease-out-soft group-focus-visible/grip:shadow-focus",
            dragging && "motion-safe:scale-[0.92]"
          )}
        >
          <Grip className="size-4" />
        </span>
      </div>
    </div>
  )
}

function Flip({ before, after, ...props }: React.ComponentProps<"div"> & Pick<ImageCompareProps, "before" | "after">) {
  const [flipped, setFlipped] = React.useState(false)
  const press = React.useRef<{ at: number; from: boolean } | null>(null)

  const down = (at: number) => {
    press.current = { at, from: flipped }
    setFlipped(!flipped)
  }
  // Letting go after a hold goes back. A short press keeps the other picture, so holding is never required.
  const up = (at: number, cancelled = false) => {
    if (press.current && (cancelled || at - press.current.at > HOLD)) setFlipped(press.current.from)
    press.current = null
  }

  return (
    <div data-slot="image-compare" data-flipped={flipped || undefined} {...props}>
      <Version image={after} spot={MIDDLE} />
      <Version image={before} spot={MIDDLE} className={cn(!flipped && "invisible")} />
      <Missing image={flipped ? before : after} className={MIDDLE} />
      <span className={cn(pill, "top-3 left-3")}>
        <LabelSwap fit="active" value={flipped ? "before" : "after"} labels={{ before: before.label, after: after.label }} />
      </span>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`Show ${before.label}`}
        className="group/flip absolute inset-0 flex cursor-pointer touch-manipulation items-end justify-center rounded-[inherit] p-3 outline-none"
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          down(event.timeStamp)
        }}
        onPointerUp={(event) => up(event.timeStamp)}
        onPointerCancel={(event) => up(event.timeStamp, true)}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return
          event.preventDefault()
          if (!event.repeat) down(event.timeStamp)
        }}
        onKeyUp={(event) => (event.key === " " || event.key === "Enter") && up(event.timeStamp)}
        onBlur={(event) => up(event.timeStamp, true)}
        // A screen reader presses without a pointer or a key.
        onClick={(event) => event.detail === 0 && setFlipped(!flipped)}
      >
        <span aria-hidden className="glass flex h-8 items-center gap-2 rounded-full px-3.5 text-ui font-medium shadow-ring transition-[box-shadow,scale] duration-[160ms] ease-out-soft group-focus-visible/flip:shadow-focus motion-safe:group-active/flip:scale-[0.96]">
          <HandIcon className="size-3.5 text-ink-3" />
          Hold for {before.label}
        </span>
      </button>
    </div>
  )
}

export { ImageCompare }
export type { CompareImage, ImageCompareProps }
