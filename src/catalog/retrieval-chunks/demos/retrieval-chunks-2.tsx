import { RetrievalChunks } from "@/components/ai/retrieval-chunks"

const CHUNKS = [
  { id: "a", document: "runbooks/postgres-failover.md", location: "Step 3", score: 0.88, snippet: "Promote the replica with pg_ctl promote, then update the DATABASE_URL secret and restart the API pods so they drop pooled connections to the old primary." },
  { id: "b", document: "incidents/2026-09-12-db-outage.md", location: "Timeline", score: 0.74, snippet: "API pods kept connecting to the demoted primary for 11 minutes because PgBouncer cached the old address. Restarting PgBouncer cleared it." },
  { id: "c", document: "runbooks/pgbouncer.md", location: "Reload", score: 0.66, snippet: "Run RELOAD on the admin console after changing the host in pgbouncer.ini. A full restart is only needed when the listen port changes." },
  { id: "d", document: "architecture/data-layer.md", score: 0.41, snippet: "All services reach Postgres through PgBouncer in transaction pooling mode." },
  { id: "e", document: "onboarding/oncall.md", score: 0.23, snippet: "Database pages go to the platform rotation first." },
]

export default function RetrievalChunksCollapsed() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Promote the replica, update DATABASE_URL, then run RELOAD on PgBouncer before restarting the API pods. Skipping the reload is what stretched the September outage to 11 minutes.
      </p>
      <RetrievalChunks chunks={CHUNKS} />
    </div>
  )
}
