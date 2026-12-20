import { Sources } from "@/components/ai/sources"

const SOURCES = [
  { url: "https://www.postgresql.org/docs/current/indexes-types.html", title: "Index types" },
  { url: "https://use-the-index-luke.com/sql/where-clause/the-equals-operator/concatenated-keys", title: "Concatenated indexes" },
  { url: "https://www.crunchydata.com/blog/postgres-indexes-for-newbies", title: "Postgres indexes for newbies" },
]

export default function SourcesOpen() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Put the equality column first in the composite index, then the range column. Postgres can then seek straight to the matching rows instead of scanning the range.
      </p>
      <Sources sources={SOURCES} defaultOpen />
    </div>
  )
}
