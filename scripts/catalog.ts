import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { preProcessFile } from "typescript"
import { RELEASES, TIER_CATEGORIES, TIERS, registryType, type CatalogMeta } from "../src/catalog/types"
import { fontItems, garbledRules, startItem, themeItem, type Rules } from "./theme"

const ROOT = process.cwd()
// Not SITE_URL: registry.json is committed, so a local run has to write the public address too.
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "poteto-ui.vercel.app"}`
const CATALOG = join(ROOT, "src/catalog")
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/
const BANNED_TEXT: [RegExp, string][] = [
  [/\u2014/, "em-dash"],
  [/\u2013/, "en-dash"],
  [/\u00b7/, "middle dot separator"],
  [/\u2022/, "bullet separator"],
]
const BANNED_CODE: [RegExp, string][] = [
  [/\bborder-l-(2|4|8|\[)/, "colored left border accent"],
  [/\b(bg|text|border|ring|fill|stroke)-(gray|zinc|neutral|slate|stone)-\d/, "hardcoded gray, use the wash ladder"],
  [/className=[^>]*#[0-9a-fA-F]{3,8}\b/, "raw hex in className, use a token"],
  [/\bshadow-(xs|sm|md|lg|xl|2xl)\b/, "drop shadow, use shadow-ring or shadow-float"],
  [/hover:-?translate-y/, "hover lift, press with scale instead"],
  [/\bfont-bold\b/, "weight 700, use font-medium or font-semibold"],
  [/from "cn"/, "import cn from @/lib/utils so the Poteto type scale merges correctly"],
  [/\bleading-(?!none\b)[\w[\].-]+\b[^"]*\b(?:sm|md|lg|xl|@\w+):text-|\b(?:sm|md|lg|xl|@\w+):text-(?:display|figure|heading|title|\[)[^"]*\bleading-(?!none\b)/, "fixed leading with a responsive text size, use text-size/leading"],
  [/^(?!.*\babsolute\b).*\brounded-(?:xs|dot|\[2px\])\b[^"]*\btransition-\[(?:width|flex-grow)\b/, "radius on one part of a stacked bar, round the fill that holds the parts (DESIGN.md 4.3)"],
  [/\bMath\.random\(\)[^;]*(?:className|width|style)/, "Math.random during render, it breaks hydration"],
]

type Problem = { where: string; message: string }

function readMetas(problems: Problem[]): CatalogMeta[] {
  const metas: CatalogMeta[] = []
  for (const dir of readdirSync(CATALOG, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    const path = join(CATALOG, dir.name, "meta.json")
    if (!existsSync(path)) {
      problems.push({ where: `src/catalog/${dir.name}`, message: "missing meta.json" })
      continue
    }
    try {
      metas.push(JSON.parse(readFileSync(path, "utf8")))
    } catch (error) {
      problems.push({ where: relative(ROOT, path), message: `invalid JSON: ${(error as Error).message}` })
    }
  }
  return metas.sort((a, b) => a.title.localeCompare(b.title))
}

// Viewport breakpoints in components that render inside chat columns and panels; md:text-* is the iOS input zoom guard.
const VIEWPORT = /(?<![\w@-])(?:max-)?(?:sm|lg|xl|2xl|md(?!:text-)):[\w[!-]/
const CONTAINED = /^src\/components\/(ai|dashboard|generative|templates|sections)\/|^src\/components\/ui\/(?!(dialog|alert-dialog|drawer|sheet|toast|sidebar|command)\.tsx$)/
const scanned = new Set<string>()

function scanFile(path: string, problems: Problem[], code: boolean) {
  if (scanned.has(path)) return
  scanned.add(path)
  const source = readFileSync(join(ROOT, path), "utf8")
  const lines = source.split("\n")
  const rules = code ? [...BANNED_TEXT, ...BANNED_CODE] : BANNED_TEXT
  if (code && CONTAINED.test(path)) rules.push([VIEWPORT, "viewport breakpoint, use a container query"])
  // The host page owns <main>; SidebarInset keeps it to match stock shadcn.
  if (code && path !== "src/components/ui/sidebar.tsx") rules.push([/<main\b/, "<main> landmark, the host page owns it; use a div"])
  lines.forEach((line, index) => {
    for (const [pattern, label] of rules) {
      if (pattern.test(line)) problems.push({ where: `${path}:${index + 1}`, message: label })
    }
  })
  // Wash fills mix against --card, so a popup on --popover must point --card at it or the fills vanish in dark mode.
  if (code && /Popup|Popover/.test(source) && !source.includes("[--card:var(--popover)]") && !source.includes("floatMotion")) {
    const line = lines.findIndex((text) => text.includes("bg-popover"))
    if (line >= 0) problems.push({ where: `${path}:${line + 1}`, message: "bg-popover without [--card:var(--popover)]" })
  }
}

function validate(metas: CatalogMeta[], problems: Problem[]) {
  const seen = new Set<string>()
  for (const meta of metas) {
    const where = `src/catalog/${meta.name}/meta.json`
    const fail = (message: string) => problems.push({ where, message })
    if (!NAME.test(meta.name ?? "")) fail(`name "${meta.name}" is not kebab case`)
    if (seen.has(meta.name)) fail(`duplicate name "${meta.name}"`)
    seen.add(meta.name)
    if (!existsSync(join(CATALOG, meta.name, "meta.json"))) fail("folder name must equal meta.name")
    for (const key of ["title", "description", "lead", "category"] as const) {
      if (!meta[key]?.trim()) fail(`empty ${key}`)
      else for (const [pattern, label] of BANNED_TEXT) if (pattern.test(meta[key])) fail(`${key} contains ${label}`)
    }
    if (!TIERS.includes(meta.tier)) fail(`tier "${meta.tier}" not in ${TIERS.join(", ")}`)
    const categories = TIER_CATEGORIES[meta.tier]
    if (categories && !categories.includes(meta.category)) fail(`${meta.tier} category "${meta.category}" not in ${categories.join(", ")}`)
    if (!RELEASES.includes(meta.release)) fail(`release "${meta.release}" not in ${RELEASES.join(", ")}`)
    if (!meta.files?.length) fail("files is empty")
    for (const file of meta.files ?? []) {
      if (!existsSync(join(ROOT, file))) fail(`file ${file} does not exist`)
      else scanFile(file, problems, true)
    }
    const minDemos = meta.tier === "base" ? 4 : 1
    if ((meta.demos?.length ?? 0) < minDemos) fail(`needs at least ${minDemos} demos`)
    for (const demo of meta.demos ?? []) {
      const file = `src/catalog/${meta.name}/demos/${demo.id}.tsx`
      if (!existsSync(join(ROOT, file))) fail(`demo file ${file} does not exist`)
      else scanFile(file, problems, true)
      if (!demo.title?.trim() || !demo.description?.trim()) fail(`demo ${demo.id} needs title and description`)
      for (const [pattern, label] of BANNED_TEXT) if (pattern.test(`${demo.title} ${demo.description}`)) fail(`demo ${demo.id} title or description contains ${label}`)
    }
    for (const file of sharedByDemos(meta)) {
      if (!file.startsWith(`src/catalog/${meta.name}/`)) fail(`a demo imports ${file}, but demos may share files only from their own folder`)
      else scanFile(file, problems, true)
      if (/"@\/catalog\//.test(readFileSync(join(ROOT, file), "utf8"))) fail(`${file} imports from the catalog, so the docs cannot show it whole`)
    }
    const source = (meta.files ?? []).filter((file) => existsSync(join(ROOT, file))).map((file) => readFileSync(join(ROOT, file), "utf8")).join("\n")
    for (const prop of meta.props ?? []) {
      for (const [pattern, label] of BANNED_TEXT) if (pattern.test(`${prop.description} ${prop.type}`)) fail(`prop ${prop.name} contains ${label}`)
      // A row can name its component, as in "SidebarMenuButton size" or "On ChartContainer.", and that component has to exist.
      const owner = prop.description?.match(/^(?:Required\. )?On [^.:]+[.:]/)?.[0].replace(/Required|On /g, "") ?? ""
      for (const [part] of `${prop.name} ${owner}`.matchAll(/\b(?:[A-Z]|use[A-Z])\w+/g)) {
        if (!new RegExp(`\\b${part}\\b`).test(source)) fail(`prop ${prop.name} names ${part}, which the item's files do not contain`)
      }
    }
    if (meta.screen !== undefined && typeof meta.screen !== "boolean") fail("screen must be a boolean")
  }
}

function fileType(meta: CatalogMeta, path: string) {
  if (path.includes("/hooks/")) return "registry:hook"
  if (path.includes("/lib/")) return "registry:lib"
  return registryType(meta)
}

const IMPORT = /from "@\/([^"]+)"/g

function resolveImport(spec: string) {
  for (const ext of [".tsx", ".ts"]) {
    const path = `src/${spec}${ext}`
    if (existsSync(join(ROOT, path))) return path
  }
  return null
}

// Sample data and scenes that several demos import from the item's own folder. The docs show them once, next to the demos.
function sharedByDemos(meta: CatalogMeta) {
  const demos = (meta.demos ?? []).map((demo) => join(ROOT, `src/catalog/${meta.name}/demos/${demo.id}.tsx`)).filter(existsSync)
  const specs = demos.flatMap((path) => [...readFileSync(path, "utf8").matchAll(IMPORT)].map((match) => match[1]))
  return [...new Set(specs)].filter((spec) => spec.startsWith("catalog/")).flatMap((spec) => resolveImport(spec) ?? [])
}

// Files and Poteto items an item needs, from its imports. Authoritative over meta.registryDependencies.
// A file the item lists itself stays its own even when another item lists it too.
function closure(meta: CatalogMeta, owner: Map<string, string>) {
  const files = new Set(meta.files)
  const deps = new Set<string>()
  const queue = [...meta.files]
  while (queue.length) {
    const file = queue.shift()!
    for (const match of readFileSync(join(ROOT, file), "utf8").matchAll(IMPORT)) {
      const path = resolveImport(match[1])
      if (!path || path === "src/lib/utils.ts" || files.has(path)) continue
      const item = owner.get(path)
      if (item) deps.add(`@poteto/${item}`)
      else {
        files.add(path)
        queue.push(path)
      }
    }
  }
  return { files: [...files], registryDependencies: [...deps].sort() }
}

function resolveAll(metas: CatalogMeta[]): CatalogMeta[] {
  const owner = new Map<string, string>()
  for (const meta of metas) for (const file of meta.files) if (!owner.has(file)) owner.set(file, meta.name)
  return metas.map((meta) => {
    const shared = sharedByDemos(meta)
    return { ...meta, ...(meta.tier === "foundation" ? { registryDependencies: [] } : closure(meta, owner)), ...(shared.length && { shared }) }
  })
}

// An item lists exactly the packages its own files import. Manual installs run that list as is.
function validatePackages(metas: CatalogMeta[], problems: Problem[]) {
  const host = new Set(["react", "react-dom", "next"])
  for (const meta of metas) {
    if (meta.tier === "foundation") continue
    const fail = (message: string) => problems.push({ where: `src/catalog/${meta.name}/meta.json`, message })
    const listed = new Set(meta.dependencies)
    const imported = new Map<string, string>()
    for (const file of meta.files) {
      const source = readFileSync(join(ROOT, file), "utf8")
      for (const { fileName } of preProcessFile(source, true, true).importedFiles) {
        if (fileName.startsWith(".") || fileName.startsWith("@/")) continue
        const name = fileName.split("/").slice(0, fileName.startsWith("@") ? 2 : 1).join("/")
        if (!host.has(name)) imported.set(name, file)
      }
    }
    for (const [name, file] of imported) if (!listed.has(name)) fail(`${file} imports ${name} but dependencies does not list it`)
    for (const name of listed) if (!imported.has(name)) fail(`dependencies lists ${name} but no file of the item imports it`)
  }
}

type RegistryItem = {
  name: string
  registryDependencies?: string[]
  files?: { path: string; type: string; target?: string }[]
  css?: Rules
  font?: { variable: string }
}

function registryItems(metas: CatalogMeta[]): RegistryItem[] {
  const items = metas
    .filter((meta) => meta.tier !== "foundation")
    .map((meta) => {
      const { files, registryDependencies = [] } = meta
      return {
        name: meta.name,
        type: registryType(meta),
        title: meta.title,
        description: meta.description,
        dependencies: meta.dependencies ?? [],
        registryDependencies: meta.name === "icons" ? registryDependencies : ["@poteto/utils", ...registryDependencies],
        files: files.map((path) => ({ path, type: fileType(meta, path) })),
      }
    })
  const utils = {
    name: "utils",
    type: "registry:lib",
    title: "Utils",
    description: "The cn helper configured for the Poteto type scale, shadows and radii.",
    dependencies: ["cn"],
    registryDependencies: ["@poteto/poteto"],
    files: [{ path: "src/lib/utils.ts", type: "registry:lib" }],
  }
  // The CLI can follow a URL in any app. It stops at an @poteto name until the app has the registry entry.
  const all: RegistryItem[] = [startItem(ROOT, SITE), themeItem(ROOT), ...fontItems(), utils, ...items]
  return all.map((item) => ({
    ...item,
    registryDependencies: item.registryDependencies?.map((name) => name.replace(/^@poteto\/(.+)$/, `${SITE}/r/$1.json`)),
  }))
}

// What stops an install or damages the app it runs in, and what no type or schema catches.
async function validateInstall(items: RegistryItem[], problems: Problem[]) {
  const urls = new Set(items.map((item) => `${SITE}/r/${item.name}.json`))
  const theme = JSON.stringify(items.find((item) => item.name === "poteto"))
  const read = new Set([...theme.matchAll(/var\((--font-[\w-]+),/g)].map((match) => match[1]))
  for (const item of items) {
    const fail = (message: string) => problems.push({ where: `registry item ${item.name}`, message })
    for (const url of item.registryDependencies ?? []) if (!urls.has(url)) fail(`depends on ${url}, which is not in the registry`)
    for (const head of await garbledRules(item.css ?? {})) fail(`the shadcn CLI writes "${head}" as different CSS, nest one level at most`)
    if (item.font && !read.delete(item.font.variable)) fail(`sets ${item.font.variable}, which the theme does not read`)
    // init overwrites without asking, so a page may only take a route that an app does not have yet.
    for (const { target } of item.files ?? []) if (target && !target.startsWith("app/poteto/")) fail(`writes ${target}, which can replace a file of the app`)
  }
  for (const variable of read) problems.push({ where: "scripts/theme.ts", message: `the theme reads ${variable}, but no font item sets it` })
}

function writeRegistry(items: RegistryItem[]) {
  const registry = { $schema: "https://ui.shadcn.com/schema/registry.json", name: "poteto", homepage: SITE, items }
  writeFileSync(join(ROOT, "registry.json"), `${JSON.stringify(registry, null, 2)}\n`)
}

function writeGenerated(metas: CatalogMeta[]) {
  const loaders = metas
    .flatMap((meta) => meta.demos.map((demo) => `  "${meta.name}/${demo.id}": () => import("./${meta.name}/demos/${demo.id}"),`))
    .join("\n")
  const banner = "// Generated by scripts/catalog.ts. Edit src/catalog/<name>/meta.json instead."
  writeFileSync(join(CATALOG, "generated.ts"), `${banner}
import type { CatalogMeta } from "./types"

export const catalog: CatalogMeta[] = ${JSON.stringify(metas, null, 2)}
`)
  // A separate file, because a server module that imports these loaders ships every demo with every page.
  writeFileSync(join(CATALOG, "demo-loaders.ts"), `${banner}
"use client"

import type { ComponentType } from "react"

export const demoLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
${loaders}
}
`)
}

const problems: Problem[] = []
const metas = readMetas(problems)
validate(metas, problems)
if (!problems.length) {
  validatePackages(resolveAll(metas), problems)
  await validateInstall(registryItems(resolveAll(metas)), problems)
}

const partial = process.argv.includes("--partial")
const owns = (meta: CatalogMeta, where: string) =>
  where.startsWith(`src/catalog/${meta.name}/`) || meta.files.some((file) => where.startsWith(`${file}:`))
const broken = new Set(metas.filter((meta) => problems.some((problem) => owns(meta, problem.where))).map((meta) => meta.name))
const valid = partial ? metas.filter((meta) => !broken.has(meta.name)) : metas

if (problems.length) {
  for (const problem of problems) console.error(`${problem.where}  ${problem.message}`)
  console.error(`\n${problems.length} problem(s) in ${metas.length} catalog item(s)`)
  if (!partial) process.exit(1)
  console.error(`--partial: writing ${valid.length} valid item(s), skipping ${broken.size}`)
}

if (!process.argv.includes("--check")) {
  const resolved = resolveAll(valid)
  writeRegistry(registryItems(resolved))
  writeGenerated(resolved)
}
console.log(`catalog ok: ${valid.length} items, ${valid.reduce((sum, meta) => sum + meta.demos.length, 0)} demos`)
