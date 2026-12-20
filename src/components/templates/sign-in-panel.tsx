import { FileSpreadsheetIcon, FileTextIcon, SparklesIcon } from "lucide-react"
import type { SignInQuote } from "@/components/templates/sign-in-data"

const BARS = [62, 74, 58, 49, 41, 36]

/** The product vignette and quote beside the form. The root hides it when the frame is narrow. */
function SignInPanel({ quote, productName }: { quote: SignInQuote; productName: string }) {
  return (
    <aside aria-label={`About ${productName}`} className="relative m-2 flex min-h-0 flex-col justify-between gap-8 overflow-hidden rounded-xl bg-stage p-6 @4xl:p-8 @5xl:p-10">
      <div className="flex flex-1 items-center">
        <div
          aria-hidden
          className="mx-auto flex w-full max-w-[400px] flex-col gap-3 rounded-lg bg-card p-4 transition-[translate,opacity] duration-[420ms] ease-out-soft starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
        >
          <div className="ml-auto max-w-[80%] rounded-lg bg-wash px-3 py-2 text-ui text-foreground">How did churn move this quarter?</div>
          <div className="flex items-start gap-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <SparklesIcon className="size-3.5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <p className="text-ui font-normal text-foreground">Churn fell from 4.1% to 3.2%. Most of the drop came from annual plans after the October price change.</p>
              <div className="flex h-20 items-end gap-1.5 rounded-sm bg-wash-faint p-2">
                {BARS.map((h, i) => (
                  <span key={i} className="flex-1 rounded-xs bg-chart-1" style={{ height: `${h}%`, opacity: i < 3 ? 0.4 : 1 }} />
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-wash px-2 text-caption text-ink-64">
                  <FileSpreadsheetIcon className="size-3" />
                  Q3 retention.xlsx
                </span>
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-wash px-2 text-caption text-ink-64">
                  <FileTextIcon className="size-3" />
                  Board deck
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <figure className="flex max-w-[460px] flex-col gap-5">
        <blockquote className="text-label font-normal text-foreground @4xl:text-title @6xl:text-heading">&ldquo;{quote.text}&rdquo;</blockquote>
        <figcaption className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-card text-caption font-medium text-ink-2">{quote.initials}</span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label font-medium text-foreground">{quote.name}</span>
            <span className="truncate text-caption text-muted-foreground">{quote.role}</span>
          </span>
        </figcaption>
      </figure>
    </aside>
  )
}

export { SignInPanel }
