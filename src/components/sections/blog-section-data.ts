type BlogPost = {
  id: string
  title: string
  excerpt: string
  category: string
  /** ISO day, as in 2026-10-07. */
  date: string
  minutes: number
  href: string
  author?: { name: string; role?: string }
  /** Optional on every post. The layout does not leave a gap without it. */
  image?: { src: string; alt: string }
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: "approvals",
    title: "We made the agent slower, and people trusted it more",
    excerpt: "Adding one approval step cost nine seconds per task. It also ended most of the messages that began with “did it already send that?”",
    category: "Research",
    date: "2026-10-07",
    minutes: 11,
    href: "#approvals",
    author: { name: "Ines Halloran", role: "Research" },
  },
  { id: "retries", title: "Retry the tool, not the whole turn", excerpt: "How we stopped throwing away four good steps because the fifth one failed.", category: "Engineering", date: "2026-09-30", minutes: 7, href: "#retries" },
  { id: "citations", title: "What a citation has to prove", excerpt: "A link is not evidence. Four checks we run before an answer may point at a source.", category: "Research", date: "2026-09-18", minutes: 9, href: "#citations" },
  { id: "october", title: "October release: schedules, shared runs and a quieter inbox", excerpt: "Agents can now start on a schedule and hand their run to a teammate.", category: "Product", date: "2026-10-01", minutes: 3, href: "#october" },
  { id: "evals", title: "Our evals passed and the product got worse", excerpt: "The week we learned that a test set ages, and what we replaced it with.", category: "Engineering", date: "2026-08-27", minutes: 13, href: "#evals" },
  { id: "words", title: "Words we took out of the interface", excerpt: "“Magic” was the first to go. The list, with what we wrote instead.", category: "Product", date: "2026-08-12", minutes: 4, href: "#words" },
  { id: "memory", title: "Let people read what the assistant remembers", excerpt: "Notes from 22 interviews about memory, and the settings page they led to.", category: "Research", date: "2026-07-29", minutes: 8, href: "#memory" },
]

export { BLOG_POSTS }
export type { BlogPost }
