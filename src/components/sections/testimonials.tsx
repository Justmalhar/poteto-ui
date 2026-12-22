import * as React from "react"
import { cn } from "@/lib/utils"
import { FeaturedQuote } from "@/components/sections/testimonials-featured"
import { QuoteCard } from "@/components/sections/testimonials-quote"
import { TESTIMONIALS, type Testimonial } from "@/components/sections/testimonials-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type TestimonialsProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items?: Testimonial[]
  layout?: "grid" | "featured" | "columns"
  surface?: "background" | "stage"
}

function Testimonials({
  eyebrow = "Customers",
  title = "Teams that let Poteto do the reading.",
  description = "From support desks to legal teams, people use Poteto for work they need to check.",
  items = TESTIMONIALS,
  layout = "grid",
  surface = "background",
  className,
  ...props
}: TestimonialsProps) {
  const id = React.useId()

  return (
    <section
      data-slot="testimonials"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", surface === "stage" ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />

        {layout === "featured" && <FeaturedQuote items={items} className={cn("mt-14 @3xl:mt-20", surface === "stage" && "[--card:var(--pt-stage)]")} />}

        {layout === "grid" && (
          <div className="mt-12 grid w-full gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
            {items.map((item) => (
              <QuoteCard key={item.name} item={item} surface={surface} className="[&>figcaption]:mt-auto" />
            ))}
          </div>
        )}

        {layout === "columns" && (
          // CSS columns flow quotes of any length into balanced stacks; the count follows the container.
          <div className="mt-12 w-full columns-1 gap-3 @xl:columns-2 @4xl:columns-3">
            {items.map((item) => (
              <QuoteCard key={item.name} item={item} surface={surface} className="mb-3 break-inside-avoid" />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export { Testimonials }
export type { TestimonialsProps }
