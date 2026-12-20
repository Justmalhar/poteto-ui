type ThreadGroup = "Today" | "Yesterday" | "Previous 7 days" | "Older"

type ThreadSummary = {
  id: string
  title: string
  group: ThreadGroup
  pinned?: boolean
  /** Opening prompt, used by hosts that load the conversation from a script. */
  prompt?: string
}

type ThreadUser = {
  name: string
  email: string
  plan: string
  initials: string
}

const THREAD_GROUPS: ThreadGroup[] = ["Today", "Yesterday", "Previous 7 days", "Older"]

const THREADS: ThreadSummary[] = [
  { id: "t1", title: "Search box debounce hook", group: "Today", pinned: true, prompt: "Write a debounce hook in React for the search box" },
  { id: "t2", title: "Orders query takes 4 seconds", group: "Today", prompt: "Why is my Postgres orders query slow?" },
  { id: "t3", title: "Streaming replies in the client", group: "Today", prompt: "How does token streaming work in a chat UI?" },
  { id: "t4", title: "Dedupe the March export", group: "Yesterday", prompt: "Clean the March orders CSV with pandas" },
  { id: "t5", title: "Memoize the settings form", group: "Yesterday", prompt: "Stop my React settings form from re-rendering" },
  { id: "t6", title: "Index for the events table", group: "Previous 7 days", pinned: true, prompt: "Which index speeds up my events query?" },
  { id: "t7", title: "Release notes for v2.4", group: "Previous 7 days", prompt: "How should streamed release notes render?" },
  { id: "t8", title: "Parse dates in billing.csv", group: "Previous 7 days", prompt: "Parse the created_at column in billing.csv with pandas" },
  { id: "t9", title: "Webhook retries with backoff", group: "Older", prompt: "How does streaming a webhook log work?" },
  { id: "t10", title: "Hydration mismatch on the dashboard", group: "Older", prompt: "Fix a hydration mismatch in my React dashboard component" },
  { id: "t11", title: "Slow count on the users table", group: "Older", prompt: "Why is count(*) slow on my Postgres users table?" },
]

const THREAD_USER: ThreadUser = { name: "Ada Okafor", email: "ada@northwind.dev", plan: "Pro", initials: "AO" }

export { THREADS, THREAD_GROUPS, THREAD_USER }
export type { ThreadGroup, ThreadSummary, ThreadUser }
