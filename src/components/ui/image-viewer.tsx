"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, ImageOffIcon, MinusIcon, PlusIcon, RotateCwIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog"
import { clampView, fitScale, openingView, thumbnailPlace, zoomAt, type Point, type Size, type View } from "@/components/ui/image-viewer-view"
import { Spinner } from "@/components/ui/spinner"

type ViewerImage = {
  /** The full picture. Leave it out while it is still being made or uploaded. */
  src?: string
  alt: string
  /** A short name for the top bar. The alt text stands in for it. */
  title?: string
  caption?: React.ReactNode
  /** Size in pixels. With it the picture opens at the right shape before it has loaded. */
  width?: number
  height?: number
  /** File name of the download. */
  download?: string
}

type ImageViewerProps = {
  images: ViewerImage[]
  /** The thumbnails, each inside an ImageViewerTrigger. */
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The picture on show. */
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** Replaces the plain download link, for a file that needs a signed address. */
  onDownload?: (image: ViewerImage, index: number) => void
  /** Buttons for the picture on show, such as Edit. They sit in the top bar. */
  actions?: (image: ViewerImage, index: number) => React.ReactNode
  /** Cover this element, which must be `relative`, instead of the page. */
  container?: React.ComponentProps<typeof DialogPortal>["container"]
}

type ViewerContext = {
  open: boolean
  index: number
  images: ViewerImage[]
  show: (index: number) => void
  register: (index: number, element: HTMLElement | null) => void
}

const Context = React.createContext<ViewerContext | null>(null)

const GROW = 420
const RETURN = 260
const STEP = 1.5
const PAN = 80
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const place = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`

function ImageViewer({ images, children, open: openProp, onOpenChange, index: indexProp, defaultIndex = 0, onIndexChange, container, ...content }: ImageViewerProps) {
  const [openState, setOpenState] = React.useState(false)
  const [indexState, setIndexState] = React.useState(defaultIndex)
  const triggers = React.useRef(new Map<number, HTMLElement>())
  const opener = React.useRef<HTMLElement | null>(null)
  const home = React.useRef<HTMLDivElement>(null)
  const open = (openProp ?? openState) && images.length > 0
  const index = Math.min(indexProp ?? indexState, images.length - 1)

  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }
  const setIndex = (next: number) => {
    setIndexState(next)
    onIndexChange?.(next)
  }

  const context: ViewerContext = {
    open,
    index,
    images,
    show: (next) => {
      opener.current = triggers.current.get(next) ?? null
      setIndex(next)
      setOpen(true)
    },
    register: (at, element) => {
      if (element) triggers.current.set(at, element)
      else triggers.current.delete(at)
    },
  }

  return (
    <Context.Provider value={context}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPortal container={container}>
          <DialogOverlay className={cn("bg-stage duration-[260ms] data-ending-style:duration-[260ms]", container !== undefined && "absolute")} />
          <DialogPrimitive.Popup
            data-slot="image-viewer"
            initialFocus={home}
            finalFocus={() => triggers.current.get(index) ?? opener.current ?? true}
            // The picture animates back inside this box, so the box stays until it has landed.
            className={cn(
              "group/viewer @container/viewer fixed inset-0 isolate z-50 overflow-hidden text-foreground outline-none data-ending-style:opacity-0 data-ending-style:transition-opacity data-ending-style:delay-[260ms] data-ending-style:duration-[1ms]",
              "motion-reduce:transition-opacity motion-reduce:duration-[160ms] motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:delay-0 motion-reduce:data-ending-style:duration-[160ms]",
              container !== undefined && "absolute"
            )}
          >
            <Viewer {...content} home={home} images={images} index={index} open={open} onIndexChange={setIndex} onClose={() => setOpen(false)} thumbnail={(at) => triggers.current.get(at)} />
          </DialogPrimitive.Popup>
        </DialogPortal>
      </Dialog>
    </Context.Provider>
  )
}

type ImageViewerTriggerProps = React.ComponentProps<"button"> & {
  /** Which picture this opens. */
  index: number
}

function ImageViewerTrigger({ index, className, onClick, ...props }: ImageViewerTriggerProps) {
  const viewer = React.useContext(Context)
  if (!viewer) throw new Error("ImageViewerTrigger must sit inside ImageViewer")
  const { register, show, images } = viewer
  const image = images[index]
  const away = viewer.open && viewer.index === index

  return (
    <button
      type="button"
      ref={(element) => register(index, element)}
      data-slot="image-viewer-trigger"
      data-away={away || undefined}
      aria-haspopup="dialog"
      aria-label={image && `Open ${image.title ?? image.alt}`}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) show(index)
      }}
      // The thumbnail is away while its picture is open, and is back just before the picture lands on it.
      className={cn(
        "relative block cursor-zoom-in overflow-hidden rounded-md outline-none transition-[scale] duration-[160ms] ease-out-soft focus-visible:shadow-focus motion-safe:active:scale-[0.98] [&_img]:transition-opacity [&_img]:delay-[240ms] [&_img]:duration-0 data-away:[&_img]:opacity-0 data-away:[&_img]:delay-0 motion-reduce:[&_img]:delay-0 motion-reduce:data-away:[&_img]:opacity-100",
        className
      )}
      {...props}
    />
  )
}

type Load = { image?: Size; status: "loading" | "ready" | "failed"; attempt: number }
const LOADING: Load = { status: "loading", attempt: 0 }

type Pointer = Point & { id: number }
type Gesture = {
  pointers: Pointer[]
  /** Where the current drag began, and the view at that moment. */
  from: Point
  view: View
  onPicture: boolean
  touch: boolean
  moved: boolean
  tap: { at: number; point: Point }
}

type ViewerProps = Pick<ImageViewerProps, "images" | "onDownload" | "actions"> & {
  /** Takes the focus on opening, so the keys work at once. */
  home: React.Ref<HTMLDivElement>
  index: number
  open: boolean
  onIndexChange: (index: number) => void
  onClose: () => void
  thumbnail: (index: number) => HTMLElement | undefined
}

function Viewer({ home, images, index, open, onIndexChange, onClose, onDownload, actions, thumbnail }: ViewerProps) {
  const stage = React.useRef<HTMLDivElement>(null)
  const room = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<HTMLDivElement>(null)
  const [area, setArea] = React.useState<Size | null>(null)
  const [loads, setLoads] = React.useState<Record<number, Load>>({})
  // Null follows the opening view, so a rotated phone or a late size still fits.
  const [moved, setMoved] = React.useState<{ view: View; eased: boolean } | null>(null)
  const [swipe, setSwipe] = React.useState<Point>({ x: 0, y: 0 })
  const [preview, setPreview] = React.useState<{ src: string; size: Size } | null>(null)
  const [announce, setAnnounce] = React.useState(false)

  const image = images[index]
  const load = loads[index] ?? LOADING
  const size: Size = (image.width && image.height ? { width: image.width, height: image.height } : load.image ?? preview?.size) ?? { width: 1200, height: 900 }
  const opening = area ? openingView(size, area) : { scale: 1, x: 0, y: 0 }
  const fit = area ? fitScale(size, area) : 1
  const view = area && moved ? clampView(moved.view, size, area) : opening
  const whole = view.scale <= fit * 1.01
  const name = image.title ?? image.alt

  const update = (index: number, change: Partial<Load>) => setLoads((all) => ({ ...all, [index]: { ...(all[index] ?? LOADING), ...change } }))

  const zoom = (scale: number, point: Point = { x: 0, y: 0 }, eased = true) => {
    if (area) setMoved({ view: zoomAt(view, scale, point, size, area), eased })
  }
  // The view is clamped, so a push past the edge changes nothing and says so.
  const pan = (dx: number, dy: number, eased = true) => {
    if (!area) return false
    const next = clampView({ ...view, x: view.x + dx, y: view.y + dy }, size, area)
    if (Math.abs(next.x - view.x) + Math.abs(next.y - view.y) < 0.5) return false
    setMoved({ view: next, eased })
    return true
  }
  const go = (step: number) => {
    const next = index + step
    if (next < 0 || next >= images.length) return
    setMoved(null)
    setSwipe({ x: 0, y: 0 })
    setAnnounce(true)
    onIndexChange(next)
  }
  const toggleZoom = (point?: Point) => zoom(whole ? Math.max(fit * 2.5, 1) : fit, point)

  React.useLayoutEffect(() => {
    const element = room.current!
    const measure = () => setArea({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const thumbnailImage = React.useEffectEvent(() => thumbnail(index)?.querySelector("img") ?? null)
  React.useLayoutEffect(() => {
    const source = thumbnailImage()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- The thumbnail lives in the page, so its picture can only be read once mounted.
    setPreview(source?.naturalWidth ? { src: source.currentSrc, size: { width: source.naturalWidth, height: source.naturalHeight } } : null)
  }, [index])

  // Where the frame has to be to lie exactly over the thumbnail, crop and corners included.
  const overThumbnail = React.useEffectEvent(() => {
    const trigger = thumbnail(index)
    const source = trigger?.querySelector("img")
    const box = source?.getBoundingClientRect()
    const target = room.current?.getBoundingClientRect()
    if (!trigger || !source || !box?.width || !target) return null
    if (box.bottom < 0 || box.right < 0 || box.top > innerHeight || box.left > innerWidth) return null
    const style = getComputedStyle(source)
    const [px = 50, py = 50] = style.objectPosition.split(" ").map(parseFloat)
    const at = thumbnailPlace(size, box, style.objectFit !== "contain", { x: px / 100, y: py / 100 })
    // The frame is laid out at the size that fits, so its own pixels are `fit` times the picture's.
    const scale = at.scale / fit
    const x = box.left + box.width / 2 - (target.left + target.width / 2) + at.x
    const y = box.top + box.height / 2 - (target.top + target.height / 2) + at.y
    const corner = parseFloat(getComputedStyle(trigger).borderTopLeftRadius) || 0
    return {
      transform: place(x, y, scale),
      clipPath: `inset(${at.crop.map((side) => `${side * fit}px`).join(" ")} round ${corner / scale}px)`,
    }
  })

  const rest = () => ({ transform: getComputedStyle(frame.current!).transform, clipPath: "inset(0px 0px 0px 0px round 0px)" })

  const ready = area !== null
  const grown = React.useRef(false)
  React.useLayoutEffect(() => {
    if (!ready || !frame.current || reduced()) return
    if (open && !grown.current) {
      grown.current = true
      const from = overThumbnail()
      frame.current.animate(from ? [from, rest()] : [{ opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1 }], { duration: from ? GROW : 220, easing: EASE })
    }
    if (!open) {
      const to = overThumbnail()
      frame.current.animate(to ? [rest(), to] : [{ opacity: 1 }, { opacity: 0 }], { duration: to ? RETURN : 160, easing: EASE, fill: "forwards" })
    }
  }, [open, ready])

  const shown = React.useRef(index)
  React.useLayoutEffect(() => {
    const step = index - shown.current
    shown.current = index
    if (!step || !frame.current) return
    const slide = reduced() ? 0 : Math.sign(step) * 40
    frame.current.animate([{ opacity: 0, translate: `${slide}px 0` }, { opacity: 1, translate: "0 0" }], { duration: slide ? 260 : 160, easing: EASE })
  }, [index])

  React.useEffect(() => {
    for (const near of [images[index - 1], images[index + 1]]) if (near?.src) new Image().src = near.src
  }, [images, index])

  const pointOf = (event: { clientX: number; clientY: number }): Point => {
    const box = room.current!.getBoundingClientRect()
    return { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 }
  }

  const onWheel = React.useEffectEvent((event: WheelEvent) => {
    event.preventDefault()
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
    // Browsers report a trackpad pinch as a wheel with Ctrl held.
    const pinch = event.ctrlKey || event.metaKey
    // A long picture is read by scrolling, so there the plain wheel moves it.
    if (!pinch && opening.scale > fit * 1.01) pan(-event.deltaX * unit, -event.deltaY * unit, false)
    else zoom(view.scale * Math.exp(-event.deltaY * unit * (pinch ? 0.01 : 0.002)), pointOf(event), false)
  })
  const gesture = React.useRef<Gesture | null>(null)
  // Safari on a Mac sends its own events for a trackpad pinch.
  const pinchFrom = React.useRef(1)
  const onSafariPinch = React.useEffectEvent((event: Event) => {
    event.preventDefault()
    if (gesture.current?.pointers.length) return
    const { scale, clientX, clientY } = event as Event & { scale: number; clientX: number; clientY: number }
    if (event.type === "gesturestart") pinchFrom.current = view.scale
    else zoom(pinchFrom.current * scale, pointOf({ clientX, clientY }), false)
  })
  React.useEffect(() => {
    const element = stage.current!
    const wheel = (event: WheelEvent) => onWheel(event)
    const pinch = (event: Event) => onSafariPinch(event)
    element.addEventListener("wheel", wheel, { passive: false })
    element.addEventListener("gesturestart", pinch)
    element.addEventListener("gesturechange", pinch)
    return () => {
      element.removeEventListener("wheel", wheel)
      element.removeEventListener("gesturestart", pinch)
      element.removeEventListener("gesturechange", pinch)
    }
  }, [])

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointOf(event)
    const last = gesture.current
    gesture.current = {
      pointers: [...(last?.pointers ?? []), { ...point, id: event.pointerId }].slice(-2),
      from: point,
      view,
      onPicture: frame.current!.contains(event.target as Node),
      touch: event.pointerType !== "mouse",
      moved: Boolean(last?.pointers.length),
      tap: last?.tap ?? { at: -1000, point },
    }
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const now = gesture.current
    const before = now?.pointers
    if (!now || !before?.some(({ id }) => id === event.pointerId)) return
    const point = pointOf(event)
    now.pointers = before.map((pointer) => (pointer.id === event.pointerId ? { ...point, id: pointer.id } : pointer))
    if (before.length === 2 && area) {
      const spread = ([a, b]: Pointer[]) => Math.hypot(a.x - b.x, a.y - b.y) || 1
      const middle = ([a, b]: Pointer[]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      const [was, is] = [middle(before), middle(now.pointers)]
      const next = zoomAt(view, (view.scale * spread(now.pointers)) / spread(before), was, size, area)
      setSwipe({ x: 0, y: 0 })
      setMoved({ view: clampView({ ...next, x: next.x + is.x - was.x, y: next.y + is.y - was.y }, size, area), eased: false })
      return
    }
    const dx = point.x - now.from.x
    const dy = point.y - now.from.y
    if (!now.moved && Math.hypot(dx, dy) < 5) return
    now.moved = true
    if (!area) return
    const next = clampView({ scale: now.view.scale, x: now.view.x + dx, y: now.view.y + dy }, size, area)
    setMoved({ view: next, eased: false })
    if (!now.touch) return
    // What the picture could not follow becomes a swipe, along one axis at a time.
    const over = { x: now.view.x + dx - next.x, y: now.view.y + dy - next.y }
    setSwipe(Math.abs(over.x) > Math.abs(over.y) ? { x: over.x, y: 0 } : { x: 0, y: over.y })
  }

  const onPointerEnd = (event: React.PointerEvent) => {
    const now = gesture.current
    if (!now?.pointers.some(({ id }) => id === event.pointerId)) return
    now.pointers = now.pointers.filter(({ id }) => id !== event.pointerId)
    if (now.pointers.length) {
      now.from = now.pointers[0]
      now.view = view
      return
    }
    if (now.moved) {
      if (event.type === "pointerup" && Math.abs(swipe.x) > 72) go(swipe.x < 0 ? 1 : -1)
      else if (event.type === "pointerup" && Math.abs(swipe.y) > 96 && whole) return onClose()
      setSwipe({ x: 0, y: 0 })
      return
    }
    if (event.type !== "pointerup") return
    if (!now.onPicture) return onClose()
    const point = pointOf(event)
    const again = event.timeStamp - now.tap.at < 320 && Math.hypot(point.x - now.tap.point.x, point.y - now.tap.point.y) < 24
    now.tap = { at: again ? -1000 : event.timeStamp, point }
    if (again) toggleZoom(point)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const keys: Record<string, () => void> = {
      // At the edge of the picture a fresh press goes on to the next one. A held key stops there.
      ArrowLeft: () => pan(PAN, 0) || event.repeat || go(-1),
      ArrowRight: () => pan(-PAN, 0) || event.repeat || go(1),
      ArrowUp: () => pan(0, PAN),
      ArrowDown: () => pan(0, -PAN),
      "+": () => zoom(view.scale * STEP),
      "=": () => zoom(view.scale * STEP),
      "-": () => zoom(view.scale / STEP),
      "0": () => zoom(fit),
      "1": () => zoom(1),
    }
    if (!keys[event.key]) return
    event.preventDefault()
    keys[event.key]()
  }

  const failed = load.status === "failed"
  const waiting = load.status === "loading"
  const dragging = moved?.eased === false || swipe.x !== 0 || swipe.y !== 0
  const chrome = "transition-opacity duration-[220ms] ease-out-soft group-data-starting-style/viewer:opacity-0 group-data-ending-style/viewer:opacity-0 group-data-ending-style/viewer:duration-[160ms]"
  const bar = "glass flex h-11 items-center rounded-full p-1 shadow-ring"

  return (
    <div ref={home} tabIndex={-1} className="absolute inset-0 outline-none" onKeyDown={onKeyDown}>
      <div
        ref={stage}
        data-slot="image-viewer-stage"
        className={cn("absolute inset-0 touch-none overflow-hidden select-none", whole ? "cursor-zoom-out" : "cursor-grab active:cursor-grabbing")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div ref={room} className={cn("pointer-events-none absolute inset-x-3 top-[68px] @2xl/viewer:inset-x-6", image.caption ? "bottom-[116px]" : "bottom-[68px]")}>
          {area && (
            <div
              ref={frame}
              data-slot="image-viewer-picture"
              className={cn(
                "pointer-events-auto absolute top-1/2 left-1/2 overflow-hidden",
                whole ? "cursor-zoom-in" : "cursor-grab active:cursor-grabbing",
                !dragging && "transition-transform duration-[260ms] ease-out-soft motion-reduce:transition-none"
              )}
              style={{
                width: size.width * fit,
                height: size.height * fit,
                marginLeft: (-size.width * fit) / 2,
                marginTop: (-size.height * fit) / 2,
                transform: place(view.x + swipe.x, view.y + swipe.y, view.scale / fit),
              }}
            >
              {load.status !== "ready" && (
                preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview.src} alt="" draggable={false} className={cn("absolute inset-0 size-full object-cover", failed && "opacity-[0.22]")} />
                ) : (
                  <div className="absolute inset-0 bg-track" />
                )
              )}
              {image.src && !failed && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${index} ${load.attempt}`}
                  src={image.src}
                  alt={image.alt}
                  draggable={false}
                  onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => update(index, { status: "ready", image: width ? { width, height } : undefined })}
                  onError={() => update(index, { status: "failed" })}
                  className={cn("absolute inset-0 size-full", waiting && "opacity-0")}
                />
              )}
            </div>
          )}
        </div>
      </div>

      <div className={cn("pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2 *:pointer-events-auto", chrome)}>
        <div className={cn(bar, "min-w-0 px-4")}>
          <DialogTitle className="truncate text-label">{name}</DialogTitle>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {actions?.(image, index)}
          <div className={cn(bar, "gap-0.5")}>
            {image.src && !failed && (onDownload ? (
              <Button variant="ghost" size="icon" aria-label="Download" onClick={() => onDownload(image, index)}><DownloadIcon aria-hidden /></Button>
            ) : (
              <Button variant="ghost" size="icon" aria-label="Download" nativeButton={false} render={<a href={image.src} download={image.download ?? ""} />}><DownloadIcon aria-hidden /></Button>
            ))}
            <DialogClose render={<Button variant="ghost" size="icon" aria-label="Close" />}><XIcon aria-hidden /></DialogClose>
          </div>
        </div>
      </div>

      {(waiting || failed) && (
        <div className={cn("pointer-events-none absolute inset-0 grid place-items-center p-6", chrome)}>
          {failed ? (
            <div role="alert" className="glass pointer-events-auto flex max-w-[280px] flex-col items-center gap-3 rounded-lg p-5 text-center shadow-ring">
              <ImageOffIcon aria-hidden className="size-5 text-ink-3" />
              <p className="text-ui text-pretty">This picture did not load.</p>
              <Button size="sm" variant="secondary" onClick={() => update(index, { status: "loading", attempt: load.attempt + 1 })}>
                <RotateCwIcon aria-hidden data-icon="inline-start" />
                Try again
              </Button>
            </div>
          ) : (
            // Late on purpose: a picture that is already in the cache never shows it.
            <div className={cn(bar, "h-9 gap-2 px-3.5 text-ui font-medium transition-opacity delay-[400ms] duration-[160ms] starting:opacity-0")}>
              <Spinner />
              {image.src ? "Loading full size" : "Still being made"}
            </div>
          )}
        </div>
      )}

      <div className={cn("pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-2 *:pointer-events-auto", chrome)}>
        {image.caption && (
          <DialogDescription className={cn(
              "glass line-clamp-2 max-w-[560px] rounded-md px-3.5 py-2 text-center text-pretty text-foreground shadow-ring transition-[opacity,visibility] duration-[160ms]",
              // Out of the way while you look closely.
              view.scale > opening.scale * 1.01 && "invisible opacity-0"
            )}
          >
            {image.caption}
          </DialogDescription>
        )}
        <div className={cn(bar, "gap-0.5")}>
          {images.length > 1 && (
            <>
              <Button variant="ghost" size="icon" aria-label="Previous picture" className="aria-disabled:opacity-50" focusableWhenDisabled disabled={index === 0} onClick={() => go(-1)}><ChevronLeftIcon aria-hidden /></Button>
              <span className="min-w-12 text-center text-ui font-medium whitespace-nowrap tabular-nums">{index + 1} of {images.length}</span>
              <Button variant="ghost" size="icon" aria-label="Next picture" className="aria-disabled:opacity-50" focusableWhenDisabled disabled={index === images.length - 1} onClick={() => go(1)}><ChevronRightIcon aria-hidden /></Button>
              <span aria-hidden className="mx-1.5 h-4 w-px bg-rule" />
            </>
          )}
          <Button variant="ghost" size="icon" aria-label="Zoom out" className="aria-disabled:opacity-50" focusableWhenDisabled disabled={whole} onClick={() => zoom(view.scale / STEP)}><MinusIcon aria-hidden /></Button>
          <Button
            variant="ghost"
            aria-label={`Zoom ${Math.round(view.scale * 100)}%. ${whole ? "Show actual size" : "Show the whole picture"}`}
            onClick={() => zoom(whole ? (fit < 0.99 ? 1 : 2) : fit)}
            className="w-14 px-0 text-ui tabular-nums"
          >
            {Math.round(view.scale * 100)}%
          </Button>
          <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => zoom(view.scale * STEP)}><PlusIcon aria-hidden /></Button>
        </div>
      </div>
      <span role="status" className="sr-only">{announce && `Picture ${index + 1} of ${images.length}, ${name}`}</span>
    </div>
  )
}

export { ImageViewer, ImageViewerTrigger }
export type { ImageViewerProps, ImageViewerTriggerProps, ViewerImage }
