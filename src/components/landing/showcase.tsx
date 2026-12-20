"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { Demo } from "@/components/docs/demo"
import { cn } from "@/lib/utils"
import { LiveMount } from "./live-mount"
import { ScaledScreen } from "./scaled-screen"

export type Showcase = { slug: string; demo: string; title: string; caption: string; screen?: boolean; base?: boolean }

// DESIGN.md 11.3: a stage well with the live component centred, a caption under it, and the whole card
// as one link. On hover the well steps one rung up the ladder; nothing lifts.
export function ShowcaseTile({ slug, demo, title, caption, screen, base }: Showcase) {
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <LiveMount
        margin="200px 0px"
        className={cn(
          "h-[280px] transition-colors duration-[220ms] ease-out-soft",
          base ? "bg-card group-hover:bg-wash-faint" : "bg-stage group-hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]",
          screen && "flex items-end px-6 pt-6"
        )}
      >
        {screen ? (
          <div className="w-full overflow-hidden rounded-t-lg bg-background shadow-ring">
            <ScaledScreen id={`${slug}/${demo}`} width={720} height={520} />
          </div>
        ) : (
          <FitDemo id={`${slug}/${demo}`} />
        )}
      </LiveMount>
      <div className={cn("flex flex-col gap-1 p-5", (base || screen) && "shadow-[0_-1px_0_var(--border)]")}>
        <h3 className="text-title font-medium">
          <Link
            href={`/components/${slug}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:shadow-focus"
          >
            {title}
          </Link>
        </h3>
        <p className="truncate text-ui font-normal text-muted-foreground">{caption}</p>
      </div>
    </article>
  )
}

// Lays the demo out in a 420px canvas, then shrinks it only as far as the well needs, never below 0.6, so
// its text still reads. It mounts with its LiveMount parent rather than waiting to be fully on screen, so a
// half-visible card is never an empty well. Inert: the whole card is the link.
const CANVAS = 420
const PAD = 40

function FitDemo({ id }: { id: string }) {
  const well = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useEffect(() => {
    const box = well.current
    const inner = content.current
    if (!box || !inner) return
    const measure = () => {
      const children = [...inner.children] as HTMLElement[]
      const width = Math.max(0, ...children.map((child) => child.offsetWidth))
      const height = inner.offsetHeight
      if (!width || !height) return
      setScale(Math.max(0.6, Math.min(1, (box.clientWidth - PAD) / width, (box.clientHeight - PAD) / height)))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={well} className="relative size-full overflow-hidden">
      <div
        aria-hidden
        inert
        className="pointer-events-none absolute top-1/2 left-1/2 transition-opacity duration-[220ms] ease-out-soft select-none motion-reduce:transition-none"
        style={{ width: CANVAS, transform: `translate(-50%, -50%) scale(${scale || 1})`, opacity: scale ? 1 : 0 }}
      >
        <div ref={content} className="flex w-full min-w-0 items-center justify-center">
          <Demo id={id} />
        </div>
      </div>
    </div>
  )
}

export function ShowcaseRow({ items }: { items: Showcase[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        // Two columns on tablets would orphan the third card, so it waits for three columns.
        <div key={item.slug} className={cn("min-w-0", index === 2 && "md:hidden lg:block")}>
          <ShowcaseTile {...item} />
        </div>
      ))}
    </div>
  )
}

// The chapter's hero: a large stage well with live, interactive components at natural size. `columns`
// lists demo ids per column; two columns sit side by side once the well is wide enough.
export function HeroWell({ columns, className, children }: { columns?: string[][]; className?: string; children?: ReactNode }) {
  return (
    <LiveMount
      margin="300px 0px"
      className={cn("@container flex min-h-[480px] items-center justify-center rounded-[36px] bg-stage px-4 py-10 md:px-12 md:py-16", className)}
    >
      {children ?? (
        <div className="grid w-full max-w-[1040px] items-center gap-6 @3xl:grid-cols-2 @3xl:gap-8">
          {columns?.map((ids) => (
            <div key={ids.join()} className="flex min-w-0 flex-col items-center gap-6">
              {ids.map((id) => (
                <div key={id} className="flex w-full min-w-0 justify-center">
                  <Demo id={id} />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </LiveMount>
  )
}
