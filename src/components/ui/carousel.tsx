"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react"
import { useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { useDirection } from "@/components/ui/direction"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation,
  opts,
  setApi,
  plugins,
  className,
  children,
  onKeyDown,
  dir,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const axis = orientation ?? (opts?.axis === "y" ? "vertical" : "horizontal")
  const inheritedDirection = useDirection()
  const direction = opts?.direction ?? (dir === "rtl" || dir === "ltr" ? dir : inheritedDirection)
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: axis === "horizontal" ? "x" : "y",
      direction,
    },
    plugins
  )
  const reduce = useReducedMotion() ?? false
  // Embla is the source of truth for scroll bounds; subscribe instead of mirroring it in state.
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!api) return () => {}
      api.on("select", onChange)
      api.on("reInit", onChange)
      return () => {
        api.off("select", onChange)
        api.off("reInit", onChange)
      }
    },
    [api]
  )
  const canScrollPrev = React.useSyncExternalStore(subscribe, () => api?.canScrollPrev() ?? false, () => false)
  const canScrollNext = React.useSyncExternalStore(subscribe, () => api?.canScrollNext() ?? false, () => false)

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev(reduce)
  }, [api, reduce])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext(reduce)
  }, [api, reduce])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return

      const target = event.target as HTMLElement
      if (target.closest("[data-slot=carousel]") !== event.currentTarget) return
      if (target.closest("input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=slider], [role=combobox], [role=listbox], [role=menu], [role=tablist], [role=radiogroup]")) return

      const [prev, next] = axis === "vertical"
        ? ["ArrowUp", "ArrowDown"]
        : direction === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"]
      if (event.key === prev) {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === next) {
        event.preventDefault()
        scrollNext()
      }
    },
    [axis, direction, onKeyDown, scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation: axis,
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        dir={direction}
        onKeyDown={handleKeyDown}
        className={cn("relative min-w-0 rounded-lg outline-none focus-visible:shadow-focus", className)}
        role="region"
        tabIndex={0}
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    // Breathing room on the cross axis keeps focus rings of slide content from
    // being clipped. Main axis padding would shift Embla's snap points.
    <div
      ref={carouselRef}
      className={cn(
        "overflow-hidden",
        orientation === "horizontal" ? "-my-1 py-1" : "px-1"
      )}
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-3 rtl:-mr-3 rtl:ml-0" : "-mt-3 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-3 rtl:pr-3 rtl:pl-0" : "pt-3",
        className
      )}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  disabled,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full bg-card",
        orientation === "horizontal"
          ? "inset-y-0 -left-12 my-auto rtl:-right-12 rtl:left-auto rtl:[&_svg]:rotate-180"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={disabled || !canScrollPrev}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollPrev()
      }}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  disabled,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full bg-card",
        orientation === "horizontal"
          ? "inset-y-0 -right-12 my-auto rtl:-left-12 rtl:right-auto rtl:[&_svg]:rotate-180"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={disabled || !canScrollNext}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollNext()
      }}
      {...props}
    >
      <ChevronRightIcon />
      <span className="sr-only">Next slide</span>
    </Button>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
}
