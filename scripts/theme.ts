import { readFileSync } from "node:fs"
import { join } from "node:path"

type Rules = { [key: string]: string | Rules }

const SKIP = [/^@import/, /^@custom-variant/, /^@layer base/, /\.docs-code/]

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

export function themeItem(root: string) {
  const source = readFileSync(join(root, "src/app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
  const cssVars: Record<"theme" | "light" | "dark", Record<string, string>> = { theme: {}, light: {}, dark: {} }
  const css: Rules = {}
  for (const block of blocks(source)) {
    if (SKIP.some((pattern) => pattern.test(block.head)) || block.body === undefined) continue
    if (block.head === "@theme inline") cssVars.theme = vars(block.body)
    else if (block.head === ":root") cssVars.light = vars(block.body)
    else if (block.head === ".dark") cssVars.dark = vars(block.body)
    else {
      const parsed = rules(block.body)
      // The shadcn CLI garbles a rule nested two deep in a utility, and the app that installs it stops compiling.
      const deep = Object.values(parsed).some((rule) => typeof rule !== "string" && Object.values(rule).some((inner) => typeof inner !== "string"))
      if (block.head.startsWith("@utility") && deep) throw new Error(`${block.head}: nest one level at most, or the shadcn CLI writes invalid CSS`)
      css[block.head] = parsed
    }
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
