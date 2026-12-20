type AgentId = "planner" | "researcher" | "coder" | "reviewer"

type Agent = { id: AgentId; name: string; role: string; initials: string }

const AGENTS: Agent[] = [
  { id: "planner", name: "Planner", role: "Splits and routes work", initials: "PL" },
  { id: "researcher", name: "Researcher", role: "Reads code and docs", initials: "RE" },
  { id: "coder", name: "Coder", role: "Writes and tests code", initials: "CO" },
  { id: "reviewer", name: "Reviewer", role: "Reviews and signs off", initials: "RV" },
]

type RunStep =
  | { kind: "plan"; agent: AgentId; text: string; steps: { label: string; agent: AgentId }[] }
  | { kind: "handoff"; agent: AgentId; from: AgentId }
  | { kind: "tool"; agent: AgentId; name: string; args: Record<string, unknown>; result: unknown; ms: number }
  | { kind: "say"; agent: AgentId; text: string }

type RunScript = { keywords: RegExp; title: string; steps: RunStep[] }

const PLAN_LABELS = (labels: [string, string, string, string]) =>
  labels.map((label, index) => ({ label, agent: AGENTS[index].id }))

const SCRIPTS: RunScript[] = [
  {
    keywords: /rate|limit|api|throttle|429/i,
    title: "Rate limit the search API",
    steps: [
      {
        kind: "plan",
        agent: "planner",
        text: "Four steps. The Researcher maps how requests reach `/api/search`, the Coder adds the limiter, and the Reviewer checks the diff before anything merges.",
        steps: PLAN_LABELS(["Break the task into steps", "Find where requests enter", "Add a sliding window limiter", "Review the diff and sign off"]),
      },
      { kind: "handoff", from: "planner", agent: "researcher" },
      {
        kind: "tool",
        agent: "researcher",
        name: "Search code",
        args: { query: "rateLimit OR middleware", path: "src/" },
        result: { matches: 3, files: ["src/middleware.ts", "src/app/api/search/route.ts", "package.json"] },
        ms: 1300,
      },
      {
        kind: "tool",
        agent: "researcher",
        name: "Read file",
        args: { path: "src/middleware.ts", lines: "1-42" },
        result: { matcher: "/api/:path*", runtime: "edge", limiter: null },
        ms: 1000,
      },
      {
        kind: "say",
        agent: "researcher",
        text: "There is no limiter today. `src/middleware.ts` already runs on every `/api/*` request at the edge, so a limiter there covers search without touching the route. `@upstash/ratelimit` is already a dependency.",
      },
      { kind: "handoff", from: "researcher", agent: "coder" },
      {
        kind: "tool",
        agent: "coder",
        name: "Edit file",
        args: { path: "src/middleware.ts", added: 18, removed: 2 },
        result: { ok: true },
        ms: 1400,
      },
      {
        kind: "tool",
        agent: "coder",
        name: "Run tests",
        args: { command: "bun test middleware" },
        result: { passed: 14, failed: 0, ms: 812 },
        ms: 1700,
      },
      {
        kind: "say",
        agent: "coder",
        text: "Added a sliding window of **60 requests a minute per IP**. Requests over the limit get a `429` with a `Retry-After` header. All 14 middleware tests pass, two of them new.",
      },
      { kind: "handoff", from: "coder", agent: "reviewer" },
      {
        kind: "tool",
        agent: "reviewer",
        name: "Review diff",
        args: { files: 2, added: 42, removed: 3 },
        result: { blocking: 0, notes: 1 },
        ms: 1500,
      },
      {
        kind: "say",
        agent: "reviewer",
        text: "Looks right. The key falls back to `x-forwarded-for`, which is correct behind the proxy. One note for later: signed in users could get a higher limit keyed on their user id. **Signed off.**",
      },
    ],
  },
  {
    keywords: /.*/,
    title: "Speed up the orders page",
    steps: [
      {
        kind: "plan",
        agent: "planner",
        text: "Four steps. The Researcher finds what makes the page slow, the Coder fixes the worst offender, and the Reviewer confirms the gain.",
        steps: PLAN_LABELS(["Break the task into steps", "Profile the slow request", "Fix the slowest query", "Review the fix and sign off"]),
      },
      { kind: "handoff", from: "planner", agent: "researcher" },
      {
        kind: "tool",
        agent: "researcher",
        name: "Read trace",
        args: { route: "/orders", samples: 50 },
        result: { p95_ms: 2840, slowest: "SELECT * FROM orders WHERE customer_id = $1 ORDER BY created_at DESC" },
        ms: 1300,
      },
      {
        kind: "tool",
        agent: "researcher",
        name: "Run query",
        args: { statement: "EXPLAIN ANALYZE SELECT ... FROM orders" },
        result: { plan: "Seq Scan on orders, then Sort", rows: 1840211, ms: 2310 },
        ms: 1200,
      },
      {
        kind: "say",
        agent: "researcher",
        text: "The page waits on one query. Postgres scans all **1.8M orders** and sorts afterwards because nothing indexes `customer_id` with `created_at`.",
      },
      { kind: "handoff", from: "researcher", agent: "coder" },
      {
        kind: "tool",
        agent: "coder",
        name: "Write migration",
        args: { path: "db/migrations/0042_orders_customer_created.sql" },
        result: { statement: "CREATE INDEX CONCURRENTLY orders_customer_created_idx ON orders (customer_id, created_at DESC)" },
        ms: 1400,
      },
      {
        kind: "tool",
        agent: "coder",
        name: "Run query",
        args: { statement: "EXPLAIN ANALYZE SELECT ... FROM orders" },
        result: { plan: "Index Scan using orders_customer_created_idx", rows: 20, ms: 1.9 },
        ms: 1500,
      },
      {
        kind: "say",
        agent: "coder",
        text: "Added a multicolumn index, built `CONCURRENTLY` so writes keep flowing. The query drops from **2.3s to 1.9ms** and the plan is now an index scan.",
      },
      { kind: "handoff", from: "coder", agent: "reviewer" },
      {
        kind: "tool",
        agent: "reviewer",
        name: "Review diff",
        args: { files: 1, added: 3, removed: 0 },
        result: { blocking: 0, notes: 0 },
        ms: 1300,
      },
      {
        kind: "say",
        agent: "reviewer",
        text: "Column order matches the filter and the sort, and the concurrent build is safe on a live table. **Signed off.**",
      },
    ],
  },
]

const SUGGESTIONS = ["Rate limit the search API", "Speed up the orders page", "Add a 429 page for the API"]

const pickScript = (prompt: string) => SCRIPTS.find((script) => script.keywords.test(prompt)) ?? SCRIPTS[SCRIPTS.length - 1]

export { AGENTS, SCRIPTS, SUGGESTIONS, pickScript }
export type { Agent, AgentId, RunScript, RunStep }
