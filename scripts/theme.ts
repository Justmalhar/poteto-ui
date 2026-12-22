import { readFileSync } from "node:fs"
import { join } from "node:path"
import { isDeepStrictEqual } from "node:util"
import { transformCss } from "@shadcn/registry/internal/updaters/update-css"

export type Rules = { [key: string]: string | Rules }

const SKIP = [/^@import/, /^@custom-variant/, /^@layer base/, /\.docs-code/]

// The variables the theme reads its three families from. `family` is for apps that load the Fontsource package instead of next/font.
const FONTS = [
  { name: "font-inter", title: "Inter", font: { import: "Inter", variable: "--font-inter", family: "'Inter Variable', sans-serif" } },
  { name: "font-plus-jakarta-sans", title: "Plus Jakarta Sans", font: { import: "Plus_Jakarta_Sans", variable: "--font-jakarta", weight: ["500", "600"], family: "'Plus Jakarta Sans Variable', sans-serif" } },
  { name: "font-geist-mono", title: "Geist Mono", font: { import: "Geist_Mono", variable: "--font-geist-mono", family: "'Geist Mono Variable', monospace" } },
]

function blocks(body: string) {
  const out: { head: string; body?: string }[] = []
  let i = 0
  while (i < body.length) {
    const open = body.indexOf("{", i)
    const semi = body.indexOf(";", i)
    if (semi !== -1 && (open === -1 || semi < open)) {
      const head = body.slice(i, semi).trim()
      if (head) out.push({ head })
      i = semi + 1
      continue
    }
    if (open === -1) break
    let depth = 1
    let j = open + 1
    while (depth && j < body.length) {
      if (body[j] === "{") depth++
      else if (body[j] === "}") depth--
      j++
    }
    out.push({ head: body.slice(i, open).trim().replace(/\s+/g, " "), body: body.slice(open + 1, j - 1) })
    i = j
  }
  return out
}

function rules(body: string): Rules {
  const out: Rules = {}
  for (const block of blocks(body)) {
    if (block.body !== undefined) out[block.head] = rules(block.body)
    else if (block.head.startsWith("@")) out[block.head] = {}
    else {
      const colon = block.head.indexOf(":")
      out[block.head.slice(0, colon).trim()] = block.head.slice(colon + 1).trim().replace(/\s+/g, " ")
    }
  }
  return out
}

function vars(body: string) {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(rules(body))) if (typeof value === "string") out[key.replace(/^--/, "")] = value
  return out
}

// Runs the CSS writer of the shadcn CLI and reads the result back. It can garble a rule, such as one nested two deep
// in a utility, and the app that installs it stops compiling.
export async function garbledRules(css: Rules) {
  const { "@theme inline": theme, ...written } = rules(await transformCss('@import "tailwindcss";', css))
  const landed: Rules = { ...(theme as Rules | undefined), ...written }
  return Object.keys(css).filter((head) => !isDeepStrictEqual(landed[head], css[head]))
}

const readGlobals = (root: string) => readFileSync(join(root, "src/app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

export function fontItems() {
  return FONTS.map(({ name, title, font }) => ({
    name,
    type: "registry:font",
    title,
    description: `${title}, in the variable the Poteto theme reads.`,
    font: { provider: "google", subsets: ["latin"], ...font },
  }))
}

// One `shadcn init <url>` that sets up an app and leaves a chat screen in it. init overwrites files without asking,
// so the page takes a route of its own instead of app/page.tsx.
export function startItem(root: string, site: string) {
  const css: Rules = {}
  for (const block of blocks(readGlobals(root))) {
    if (/^@import (?!"tailwindcss")/.test(block.head)) css[block.head] = {}
    else if (block.head === "@layer base" && block.body) css[block.head] = rules(block.body)
  }
  return {
    name: "start",
    type: "registry:base",
    extends: "none",
    title: "Poteto start",
    description: "The Poteto theme, fonts, cn helper and registry entry, with a chat screen at /poteto.",
    config: {
      style: "base-nova",
      iconLibrary: "lucide",
      tailwind: { baseColor: "neutral" },
      registries: { "@poteto": `${site}/r/{name}.json` },
    },
    dependencies: ["shadcn", "tw-animate-css"],
    registryDependencies: ["@poteto/poteto", "@poteto/utils", ...FONTS.map((font) => `@poteto/${font.name}`), "@poteto/chat-starter"],
    files: [{ path: "scripts/start-page.tsx", type: "registry:page", target: "app/poteto/page.tsx" }],
    css,
    docs: "Poteto is ready. Start your dev server and open /poteto to see the chat screen.",
  }
}

export function themeItem(root: string) {
  const cssVars: Record<"theme" | "light" | "dark", Record<string, string>> = { theme: {}, light: {}, dark: {} }
  const css: Rules = {}
  for (const block of blocks(readGlobals(root))) {
    if (SKIP.some((pattern) => pattern.test(block.head)) || block.body === undefined) continue
    if (block.head === "@theme inline") cssVars.theme = vars(block.body)
    else if (block.head === ":root") cssVars.light = vars(block.body)
    else if (block.head === ".dark") cssVars.dark = vars(block.body)
    else css[block.head] = rules(block.body)
  }
  return {
    name: "poteto",
    type: "registry:theme",
    title: "Poteto theme",
    description: "Poteto tokens: ink and wash ladder, type scale, radii, shadows, motion curves and utilities, light and dark.",
    dependencies: ["tw-animate-css"],
    registryDependencies: [],
    files: [],
    cssVars,
    css,
  }
}
