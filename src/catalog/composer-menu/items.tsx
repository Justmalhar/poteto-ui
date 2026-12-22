import { EraserIcon, FileSpreadsheetIcon, FileTextIcon, GitCompareIcon, LanguagesIcon, ListChecksIcon, SparklesIcon, TelescopeIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { ComposerMenuItem, ComposerMenuTrigger } from "@/components/ai/composer-menu"

const person = (initials: string) => (
  <Avatar size="xs">
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>
)

export const FILES: ComposerMenuItem[] = [
  { value: "refund-policy.pdf", description: "Policies, edited 3 Oct", icon: <FileTextIcon />, group: "Files", keywords: ["returns", "money back"] },
  { value: "returns-2026.csv", description: "4,120 rows", icon: <FileSpreadsheetIcon />, group: "Files" },
  { value: "tone-guide.md", description: "Brand", icon: <FileTextIcon />, group: "Files" },
  { value: "payroll-q3.xlsx", disabled: "Ask Marta for access", icon: <FileSpreadsheetIcon />, group: "Files" },
]

export const PEOPLE: ComposerMenuItem[] = [
  { value: "Priya Nair", description: "Support lead", icon: person("P"), group: "People" },
  { value: "Tomas Lindqvist", description: "Finance", icon: person("T"), group: "People" },
]

export const AGENTS: ComposerMenuItem[] = [
  { value: "Researcher", description: "Reads the web and cites it", icon: <TelescopeIcon />, group: "Agents" },
  { value: "Reviewer", description: "Checks claims against your files", icon: <ListChecksIcon />, group: "Agents" },
]

export const COMMANDS: ComposerMenuItem[] = [
  { value: "compare", description: "Two or more files, side by side", icon: <GitCompareIcon /> },
  { value: "summarize", description: "The thread or a file", icon: <SparklesIcon />, keywords: ["tldr", "short"] },
  {
    value: "translate",
    description: "Choose a language",
    icon: <LanguagesIcon />,
    items: [
      { value: "to-german", label: "German" },
      { value: "to-japanese", label: "Japanese" },
      { value: "to-portuguese", label: "Portuguese" },
      { value: "to-hindi", label: "Hindi" },
    ],
  },
  { value: "clear", description: "Empties the draft at once", icon: <EraserIcon />, run: true },
]

export const TRIGGERS: ComposerMenuTrigger[] = [
  { char: "@", label: "Files, people and agents", items: [...FILES, ...PEOPLE, ...AGENTS] },
  { char: "/", label: "Commands", start: true, items: COMMANDS },
]
