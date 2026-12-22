import * as React from "react"
import { cn } from "@/lib/utils"
import { LogoCarousel } from "@/components/sections/logo-cloud-carousel"
import { WORDMARKS, WordmarkLogo, type Wordmark } from "@/components/sections/logo-cloud-wordmark"
import { SECTION_COLUMN } from "@/components/sections/marketing-copy"

type LogoCloudProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  items?: Wordmark[]
  variant?: "row" | "grid" | "carousel"
  interval?: number
}

function LogoCloud({
  title = "Trusted by teams who ship every week",
  items = WORDMARKS,
  variant = "row",
  interval,
  className,
  ...props
}: LogoCloudProps) {
  const id = React.useId()
  const grid = variant === "grid"
  return (
    <section
      data-slot="logo-cloud"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", grid ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, grid ? "py-16 @3xl:py-20" : "py-12 @3xl:py-16")}>
        <h2 id={id} className="text-center text-label font-medium text-balance text-muted-foreground">
          {title}
        </h2>
        {variant === "carousel" ? (
          <LogoCarousel items={items} interval={interval} className="mt-8" />
        ) : grid ? (
          <ul className="mt-8 grid grid-cols-2 gap-2 @2xl:grid-cols-4">
            {items.map((item) => (
              <li key={item.name} className="flex h-24 items-center justify-center rounded-lg bg-card text-ink-64 @3xl:h-28">
                <WordmarkLogo {...item} className="scale-[0.85] @md:scale-100" />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-x-10 gap-y-6 @3xl:gap-x-14">
            {items.map((item) => (
              <li key={item.name} className="text-ink-64">
                <WordmarkLogo {...item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export { LogoCloud }
export type { LogoCloudProps }
