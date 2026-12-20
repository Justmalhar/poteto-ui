import type { LucideIcon } from "lucide-react"
import {
  BookOpenIcon,
  BrainIcon,
  CalendarIcon,
  ChefHatIcon,
  CodeIcon,
  FolderIcon,
  GitPullRequestIcon,
  LineChartIcon,
  ListChecksIcon,
  MailIcon,
  MapIcon,
  MessageCircleIcon,
  NotebookPenIcon,
  PenLineIcon,
  SearchIcon,
} from "lucide-react"

const MOVES: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: MessageCircleIcon, title: "Ask anything", description: "Questions, drafts, code or a second opinion. Follow up the way you would with a colleague." },
  { icon: ListChecksIcon, title: "Hand it a task", description: "It plans the steps, uses your tools and checks back before anything irreversible." },
  { icon: BrainIcon, title: "It remembers what matters", description: "Preferences and context carry over between chats. You can see and delete them any time." },
]

type Interest = { id: string; label: string; icon: LucideIcon; prompt: string; reply: string }

const INTERESTS: Interest[] = [
  {
    id: "writing",
    label: "Writing",
    icon: PenLineIcon,
    prompt: "Tighten this: We are reaching out to let you know the launch has been moved.",
    reply: "\"Heads up: the launch has moved.\" Lead with the news and drop the throat clearing. If people need the new date, put it in the same line: \"The launch has moved to May 14.\"",
  },
  {
    id: "coding",
    label: "Coding",
    icon: CodeIcon,
    prompt: "Explain a race condition in two sentences.",
    reply: "A race condition is when two pieces of code touch the same data at once and the result depends on which one finishes first. It works in testing, then fails in production when the timing changes.",
  },
  {
    id: "research",
    label: "Research",
    icon: SearchIcon,
    prompt: "Cohort study or randomized trial: what's the difference?",
    reply: "A cohort study watches groups that already differ and sees what happens to them. A randomized trial assigns the difference by chance, so it can show cause, not just correlation.",
  },
  {
    id: "data",
    label: "Data analysis",
    icon: LineChartIcon,
    prompt: "How do I spot outliers in a column of prices?",
    reply: "Start with the interquartile range: anything below Q1 minus 1.5 IQR or above Q3 plus 1.5 IQR is worth a look. Plot a box plot first, so you see whether they are errors or just expensive items.",
  },
  {
    id: "travel",
    label: "Planning trips",
    icon: MapIcon,
    prompt: "Plan a slow Saturday in Lisbon.",
    reply: "Coffee and a pastel de nata in Príncipe Real, then wander down to the river through Bairro Alto. Lunch at the Time Out market, a tram 28 ride in the afternoon, and sunset at Miradouro da Senhora do Monte.",
  },
  {
    id: "cooking",
    label: "Cooking",
    icon: ChefHatIcon,
    prompt: "What can I make with eggs, spinach and feta?",
    reply: "A quick shakshuka-style skillet. Wilt the spinach in olive oil with garlic, crack in four eggs, crumble feta on top and cover for five minutes. Bread on the side for scooping.",
  },
  {
    id: "learning",
    label: "Learning",
    icon: BookOpenIcon,
    prompt: "Quiz me on three Spanish verbs.",
    reply: "Let's go. How do you say \"we eat\" with comer? Then \"they live\" with vivir, and \"I speak\" with hablar. Answer all three and I'll tell you how you did.",
  },
  {
    id: "notes",
    label: "Meeting notes",
    icon: NotebookPenIcon,
    prompt: "Turn messy notes into three action items.",
    reply: "Paste them in and I'll pull out who does what by when. Each item gets an owner, a verb and a date, and anything without an owner goes into a short open questions list.",
  },
]

type Tool = { id: string; label: string; description: string; icon: LucideIcon }

const TOOLS: Tool[] = [
  { id: "mail", label: "Email", description: "Draft replies and find threads", icon: MailIcon },
  { id: "calendar", label: "Calendar", description: "See your week and book time", icon: CalendarIcon },
  { id: "files", label: "Files", description: "Search and cite your documents", icon: FolderIcon },
  { id: "code", label: "Code", description: "Read repositories and pull requests", icon: GitPullRequestIcon },
]

export { INTERESTS, MOVES, TOOLS }
export type { Interest, Tool }
