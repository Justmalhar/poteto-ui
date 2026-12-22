import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { RELEASES, type ChangeKind, type Release } from "@/components/sections/changelog-section-data"
import { ActionLink, SECTION_COLUMN, SECTION_PAD, SectionIntro, type SectionAction } from "@/components/sections/marketing-copy"

type ChangelogSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  releases?: Release[]
  layout?: "timeline" | "compact"
  surface?: "background" | "stage"
  more?: SectionAction | null
}

const KINDS: { kind: ChangeKind; label: string }[] = [
  { kind: "new", label: "New" },
  { kind: "improved", label: "Improved" },
  { kind: "fixed", label: "Fixed" },
]

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const printDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`))

function sorted(changes: Release["changes"]) {
  return KINDS.flatMap(({ kind, label }) => changes.filter((change) => change.kind === kind).map((change) => ({ ...change, label })))
}

function ChangeList({ changes, dense, className }: { changes: Release["changes"]; dense?: boolean; className?: string }) {
  return (
    <ul className={cn("flex flex-col", dense ? "gap-2" : "gap-3", className)}>
      {sorted(changes).map((change) => (
        <li key={change.text} className="flex items-start gap-3 text-ui">
          <Badge variant="wash" className="w-[68px] shrink-0">
            {change.label}
          </Badge>
          <span className="pt-0.5 text-pretty">{change.text}</span>
        </li>
      ))}
    </ul>
  )
}

function Timeline({ releases, stage }: { releases: Release[]; stage: boolean }) {
  return (
    <ol className="mt-12 flex w-full max-w-4xl flex-col @3xl:mt-16">
      {releases.map((release, index) => (
        <li key={release.version} className="relative grid gap-4 pb-14 pl-8 last:pb-0 @3xl:grid-cols-[148px_minmax(0,1fr)] @3xl:gap-10 @3xl:pl-0">
          {/* The rail runs through the dots in a gutter of its own; at wide widths it moves between the date and the entry. */}
          <span aria-hidden className="absolute top-0 bottom-0 left-[5px] @3xl:left-[167px]">
            <span className={cn("absolute top-2 left-0 w-px bg-rule", index === releases.length - 1 ? "h-0" : "-bottom-2")} />
            <span className="absolute top-1.5 -left-[4px] size-[9px] rounded-full @3xl:top-[11px] bg-foreground shadow-[0_0_0_4px_var(--background)] in-data-[surface=stage]:shadow-[0_0_0_4px_var(--pt-stage)]" />
          </span>
          <div className="flex items-center gap-3 @3xl:sticky @3xl:top-8 @3xl:flex-col @3xl:items-end @3xl:gap-2 @3xl:self-start @3xl:pt-1.5 @3xl:text-right">
            <time dateTime={release.date} className="text-label font-medium">
              {printDate(release.date)}
            </time>
            <Badge variant="outline" className="font-mono">
              v{release.version}
            </Badge>
          </div>
          <article className="flex min-w-0 flex-col gap-5 @3xl:pl-10">
            <h3 className="font-display text-[24px]/[30px] font-semibold tracking-[-0.02em] text-balance">{release.title}</h3>
            {release.summary && <p className="max-w-2xl text-prose font-normal text-pretty text-muted-foreground">{release.summary}</p>}
            {release.media && (
              <div className={cn("flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-lg px-4 py-10 @md:px-6 *:max-w-full", stage ? "bg-card" : "bg-stage")}>
                {release.media}
              </div>
            )}
            {/* The list sits right on the stage there, so its wash badges mix against the stage. */}
            <ChangeList changes={release.changes} className={cn(stage && "[--card:var(--pt-stage)]")} />
          </article>
        </li>
      ))}
    </ol>
  )
}

function Compact({ releases, stage }: { releases: Release[]; stage: boolean }) {
  return (
    <ol className={cn("mt-12 w-full max-w-4xl rounded-lg bg-card px-6", !stage && "shadow-ring")}>
      {releases.map((release) => (
        <li
          key={release.version}
          className="grid gap-3 py-6 shadow-[0_1px_0_var(--border)] last:shadow-none @2xl:grid-cols-[160px_minmax(0,1fr)] @2xl:gap-8"
        >
          <div className="flex items-center gap-3 @2xl:flex-col @2xl:items-start @2xl:gap-1.5">
            <span className="font-mono text-ui font-medium">v{release.version}</span>
            <time dateTime={release.date} className="text-caption text-muted-foreground">
              {printDate(release.date)}
            </time>
          </div>
          <article className="flex min-w-0 flex-col gap-3">
            <h3 className="text-title font-medium">{release.title}</h3>
            <ChangeList changes={release.changes} dense />
          </article>
        </li>
      ))}
    </ol>
  )
}

function ChangelogSection({
  eyebrow = "Changelog",
  title = "What is new in Poteto.",
  description = "Every release, with what changed and why. New versions ship most weeks.",
  releases = RELEASES,
  layout = "timeline",
  surface = "background",
  more = { label: "All releases", href: "#" },
  className,
  ...props
}: ChangelogSectionProps) {
  const id = React.useId()
  const stage = surface === "stage"

  return (
    <section
      data-slot="changelog-section"
      data-surface={surface}
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", stage ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        {layout === "compact" ? <Compact releases={releases} stage={stage} /> : <Timeline releases={releases} stage={stage} />}
        {more && <ActionLink action={more} className="mt-10" />}
      </div>
    </section>
  )
}

export { ChangelogSection }
export type { ChangelogSectionProps }
