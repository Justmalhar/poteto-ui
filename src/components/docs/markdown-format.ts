import { SITE_URL } from "@/app/_brand/site"
import { findPage, markdownPath } from "./pages"

// A code block whose fence is longer than any run of backticks inside it.
export function fence(code: string, lang: string) {
  const longest = Math.max(2, ...[...code.matchAll(/`{3,}/g)].map((run) => run[0].length))
  const ticks = "`".repeat(longest + 1)
  return `${ticks}${lang}\n${code.trimEnd()}\n${ticks}`
}

export const inlineCode = (text: string) => (text.includes("`") ? `\`\` ${text} \`\`` : `\`${text}\``)

// "<label>" in a sentence would read as an HTML tag and vanish from the rendered page.
export const plain = (text: string) => text.replace(/<(?=[A-Za-z/])/g, "\\<")

const cell = (text: string) => text.replace(/\s+/g, " ").trim().replace(/\|/g, "\\|")
const row = (cells: string[]) => `| ${cells.map(cell).join(" | ")} |`
export const table = (head: string[], rows: string[][]) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n")

// Links between pages go from Markdown to Markdown.
export function markdownLink(text: string, href: string) {
  const [path, hash] = href.split("#")
  const url = href.startsWith("/") ? `${SITE_URL}${findPage(path) ? markdownPath(path) : path}${hash ? `#${hash}` : ""}` : href
  return `[${text}](${url})`
}
