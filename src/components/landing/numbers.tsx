import { cn } from "@/lib/utils"
import { COLUMN } from "./chapter"
import { Reveal } from "./motion"

export type Figure = { value: number; label: string }

// Final values are rendered on the server, so the first paint is already true; nothing counts up from zero.
// Figures step past text-figure (30) to 72: here the numbers are the content, not a detail inside a card.
export function Numbers({ figures }: { figures: Figure[] }) {
  return (
    <section aria-labelledby="numbers" className="mt-24 md:mt-40">
      <Reveal className={cn(COLUMN, "flex flex-col items-center")}>
        <h2 id="numbers" className="text-label font-medium text-ink-64">
          By the numbers
        </h2>
        <dl className="mt-10 grid w-full grid-cols-2 gap-x-6 gap-y-12 md:mt-14 lg:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col items-center gap-2 text-center">
              <dt className="order-2 text-label font-normal text-muted-foreground md:text-title md:font-normal">{figure.label}</dt>
              <dd className="order-1 font-display text-[48px]/[52px] font-semibold tracking-[-0.035em] md:text-[72px]/[76px]">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
