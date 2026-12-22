import * as React from "react"
import { ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ApprovalScene, BentoSlab, CitationScene, DiffScene, PlanScene, SpendScene, VoiceScene } from "@/components/sections/bento-section-scenes"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type BentoTile = {
  id: string
  title: string
  description: string
  /** Tall takes two rows from two columns up. Wide takes two columns once there are three. */
  size?: "small" | "wide" | "tall"
  href?: string
  scene: React.ReactNode
}

type BentoSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  tiles?: BentoTile[]
}

const BENTO_TILES: BentoTile[] = [
  { id: "plan", size: "tall", title: "Hands back finished work", description: "Give it a goal. It plans the steps, runs them and returns something you can open.", scene: <PlanScene /> },
  { id: "code", size: "wide", title: "Fixes the code and proves it", description: "Every change arrives as a diff, with your own tests run against it.", scene: <DiffScene /> },
  { id: "sources", title: "Answers you can check", description: "Each claim links to the line it came from.", scene: <CitationScene /> },
  { id: "spend", title: "Costs you can see", description: "Set a limit per run and watch where it goes.", scene: <SpendScene /> },
  { id: "approval", size: "wide", title: "Asks before it acts", description: "Anything that leaves your company waits for a yes. Try it: the buttons work.", scene: <ApprovalScene /> },
  { id: "voice", title: "Works while you walk", description: "Talk to it. It listens, checks and answers aloud.", scene: <VoiceScene /> },
]

const SPAN = { small: "", wide: "@4xl:col-span-2", tall: "@2xl:row-span-2" } as const

function Tile({ tile, fill }: { tile: BentoTile; fill: boolean }) {
  const size = tile.size ?? "small"
  return (
    <li
      data-size={size}
      className={cn(
        "group/tile relative flex min-w-0 flex-col rounded-xl bg-stage p-2 has-[h3_a:focus-visible]:shadow-focus",
        SPAN[size],
        fill && (size === "wide" ? "@2xl:col-span-2" : "@2xl:col-span-2 @4xl:col-span-1")
      )}
    >
      {/* The whole tile is the link's target, but controls inside the scene keep their own clicks. */}
      <div className={cn("relative z-1 min-h-0 @2xl:h-auto @2xl:flex-1", size === "tall" ? "h-[660px]" : "h-[360px]", tile.href && "pointer-events-none [&_:is(a,button,input,textarea,[tabindex])]:pointer-events-auto")}>{tile.scene}</div>
      <div className="flex flex-col gap-1.5 px-3 pt-4 pb-3 @3xl:px-4 @3xl:pb-4">
        <h3 className="text-title font-medium text-foreground">
          {tile.href ? (
            <a href={tile.href} className="inline-flex items-center gap-0.5 outline-none after:absolute after:inset-0 after:rounded-xl">
              {tile.title}
              <ChevronRightIcon aria-hidden className="size-4 text-ink-3 transition-[translate] duration-[160ms] ease-out-soft group-hover/tile:translate-x-0.5 motion-reduce:transition-none" />
            </a>
          ) : (
            tile.title
          )}
        </h3>
        <p className="text-ui font-normal text-pretty text-muted-foreground">{tile.description}</p>
      </div>
    </li>
  )
}

function BentoSection({
  eyebrow = "What it does",
  title = "Real work, in plain view.",
  description = "Six jobs people hand over in their first week. Every tile below is running.",
  tiles = BENTO_TILES,
  className,
  ...props
}: BentoSectionProps) {
  const id = React.useId()
  // At two columns a tall tile uses two cells. An odd total leaves a hole, which the last tile fills.
  const odd = (tiles.length + tiles.filter((tile) => tile.size === "tall").length) % 2 === 1
  return (
    <section data-slot="bento-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        {/* Rows fill in reading order. Dense packing would close gaps by moving tiles ahead of their turn. */}
        <ul className="mt-12 grid grid-cols-1 gap-3 @2xl:auto-rows-[440px] @2xl:grid-cols-2 @3xl:mt-16 @4xl:grid-cols-3">
          {tiles.map((tile, index) => (
            <Tile key={tile.id} tile={tile} fill={odd && index === tiles.length - 1} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export { BentoSection, BentoSlab, BENTO_TILES, PlanScene, DiffScene, CitationScene, SpendScene, ApprovalScene, VoiceScene }
export type { BentoSectionProps, BentoTile }
