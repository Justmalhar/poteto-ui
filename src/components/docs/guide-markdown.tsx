import { Fragment, isValidElement, Suspense, type ReactNode } from "react"
import Link from "next/link"
import Chat from "@/app/(docs)/docs/streaming/chat"
import { DocsCodeBlock } from "./code-block"
import { Code, DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode, P, PageNav, TextLink } from "./docs-page"
import { InstallTabs } from "./install-tabs"
import { fence, inlineCode, markdownLink, table } from "./markdown-format"

// The guides are TSX pages, and those pages are the only copy of their text. This walks the elements a guide
// returns and writes them as Markdown, so an edit to a guide changes both versions.

type Props = Record<string, unknown> & { children?: ReactNode }
type Writer = (props: Props) => Promise<string> | string

const block = (text: string) => (text.trim() ? `\n\n${text.trim()}\n\n` : "")
const oneLine = (text: string) => text.replace(/\s+/g, " ").trim()
const codeBlock = (code: unknown, lang: unknown, label: unknown) => block(`${label ? `${label}:\n\n` : ""}${fence(String(code), String(lang))}`)
const link: Writer = async ({ href, children }) => markdownLink(oneLine(await write(children)), String(href))

// Client components cannot be called here, and some server ones say more than their text. Each has a writer.
const COMPONENTS = new Map<unknown, Writer>([
  [DocsArticle, ({ children }) => write(children)],
  [DocsHeader, ({ title, lead }) => block(`# ${title}\n\n${lead}`)],
  [DocsSection, async ({ title, children }) => block(`## ${title}\n\n${await write(children)}`)],
  [P, async ({ children }) => block(oneLine(await write(children)))],
  [InlineCode, async ({ children }) => inlineCode(await write(children))],
  [Code, ({ code, lang = "tsx", label }) => codeBlock(code, lang, label)],
  [DocsCodeBlock, ({ code, label }) => codeBlock(code, "text", label)],
  [InstallTabs, ({ commands }) => block(fence((commands as { code: string }[])[0].code, "bash"))],
  [
    DocsTable,
    async ({ head, rows }) => block(table(head as string[], await Promise.all((rows as ReactNode[][]).map((row) => Promise.all(row.map(write)))))),
  ],
  [Link, link],
  [TextLink, link],
  // The reading order is in llms.txt, and the demo is the code printed below it.
  [PageNav, () => ""],
  [Chat, () => ""],
])

const TAGS: Record<string, Writer> = {
  p: async ({ children }) => block(oneLine(await write(children))),
  h2: async ({ children }) => block(`## ${oneLine(await write(children))}`),
  h3: async ({ children }) => block(`### ${oneLine(await write(children))}`),
  code: async ({ children }) => inlineCode(await write(children)),
  a: link,
  ul: async ({ children }) => block(await write(children)),
  dl: async ({ children }) => block(await write(children)),
  // A list item is one line: what comes first, then the rest after a colon.
  li: async ({ children }) => `- ${(await write(children)).trim().replace(/\s*\n\s*/g, ": ")}\n`,
  dt: async ({ children }) => `- ${oneLine(await write(children))}: `,
  dd: async ({ children }) => `${oneLine(await write(children))}\n`,
  // The structured data of a page is for search engines.
  script: () => "",
}

async function write(node: ReactNode): Promise<string> {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return (await Promise.all(node.map(write))).join("")
  if (!isValidElement<Props>(node)) throw new Error("A guide holds a node that has no Markdown form.")
  const { type, props } = node
  if (props["aria-hidden"]) return ""
  const writer = COMPONENTS.get(type) ?? (typeof type === "string" ? TAGS[type] : undefined)
  if (writer) return writer(props)
  if (typeof type === "string" || type === Fragment || type === Suspense) return write(props.children)
  if (typeof type === "function" && !("$$typeof" in type)) return write(await (type as (props: Props) => ReactNode | Promise<ReactNode>)(props))
  // Failing the build beats dropping part of a guide without a word.
  throw new Error("A guide uses a client component with no Markdown form. Add one to COMPONENTS in src/components/docs/guide-markdown.tsx.")
}

export async function guideMarkdown(path: string) {
  const { default: Guide } = (await import(`@/app/(docs)/docs/${path.split("/").pop()}/page`)) as { default: () => ReactNode | Promise<ReactNode> }
  return (await write(await Guide())).replace(/\n{3,}/g, "\n\n").trim()
}
