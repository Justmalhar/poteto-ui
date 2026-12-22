import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Testimonial } from "@/components/sections/testimonials-data"

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase()
}

// Splits the quote around its highlight so the phrase carries full ink; a quote with no highlight is all ink.
function QuoteText({ quote, highlight }: Pick<Testimonial, "quote" | "highlight">) {
  const at = highlight ? quote.indexOf(highlight) : -1
  if (!highlight || at < 0) return <span className="text-foreground">{quote}</span>
  return (
    <>
      {quote.slice(0, at)}
      <span className="text-foreground">{highlight}</span>
      {quote.slice(at + highlight.length)}
    </>
  )
}

function Byline({ item, size = "default" }: { item: Testimonial; size?: "default" | "lg" }) {
  return (
    <figcaption className="flex min-w-0 max-w-full items-center gap-3 text-start">
      <Avatar size={size}>
        <AvatarFallback>{initials(item.name)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-label font-medium">{item.name}</span>
        <span className="truncate text-caption text-muted-foreground">
          {item.role}
          {item.company && `, ${item.company}`}
        </span>
      </span>
    </figcaption>
  )
}

function QuoteCard({ item, surface, className }: { item: Testimonial; surface: "background" | "stage"; className?: string }) {
  return (
    <figure
      className={cn(
        "flex flex-col gap-6 rounded-lg bg-card p-6",
        // On the white background the slab steps down to the stage tone; --card follows so the avatar wash mixes against it.
        surface === "background" && "[--card:var(--pt-stage)] dark:[--card:var(--pt-surface)]",
        className
      )}
    >
      <blockquote className="text-prose font-normal text-pretty text-ink-64">
        <p>
          <QuoteText quote={item.quote} highlight={item.highlight} />
        </p>
      </blockquote>
      <Byline item={item} />
    </figure>
  )
}

export { QuoteCard, QuoteText, Byline, initials }
