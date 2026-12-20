import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { RELEASES, TEMPLATE_CATEGORIES, TIERS, type CatalogMeta } from "../src/catalog/types"
import { themeItem } from "./theme"

const ROOT = process.cwd()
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

function scanFile(path: string, problems: Problem[], code: boolean) {
  const lines = readFileSync(join(ROOT, path), "utf8").split("\n")
  const rules = code ? [...BANNED_TEXT, ...BANNED_CODE] : BANNED_TEXT
  lines.forEach((line, index) => {
    for (const [pattern, label] of rules) {
      if (pattern.test(line)) problems.push({ where: `${path}:${index + 1}`, message: label })
    }
  })
}

function validate(metas: CatalogMeta[], problems: Problem[]) {
  const names = new Set(metas.map((meta) => meta.name))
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
    if (meta.tier === "template" && !(TEMPLATE_CATEGORIES as readonly string[]).includes(meta.category))
      fail(`template category "${meta.category}" not in ${TEMPLATE_CATEGORIES.join(", ")}`)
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
      for (const [pattern, label] of BANNED_TEXT) if (pattern.test(demo.description ?? "")) fail(`demo ${demo.id} description contains ${label}`)
    }
    for (const dep of meta.registryDependencies ?? []) {
      const local = dep.startsWith("@poteto/") ? dep.slice("@poteto/".length) : null
      if (local && !names.has(local)) fail(`registry dependency ${dep} is not in the catalog`)
    }
  }
}

function fileType(meta: CatalogMeta, path: string) {
  if (path.includes("/hooks/")) return "registry:hook"
  if (path.includes("/lib/")) return "registry:lib"
  if (meta.tier === "base") return "registry:ui"
  if (meta.tier === "template") return "registry:block"
  return "registry:component"
}

const IMPORT = /from "@\/([^"]+)"/g

function resolveImport(spec: string) {
  for (const ext of [".tsx", ".ts"]) {
    const path = `src/${spec}${ext}`
    if (existsSync(join(ROOT, path))) return path
  }
  return null
}

function closure(meta: CatalogMeta, owner: Map<string, string>) {
  const files = new Set(meta.files)
  const deps = new Set(meta.registryDependencies ?? [])
  const queue = [...meta.files]
  while (queue.length) {
    const file = queue.shift()!
    for (const match of readFileSync(join(ROOT, file), "utf8").matchAll(IMPORT)) {
      const path = resolveImport(match[1])
      if (!path || path === "src/lib/utils.ts") continue
      const item = owner.get(path)
      if (item && item !== meta.name) deps.add(`@poteto/${item}`)
      else if (!item && !files.has(path)) {
        files.add(path)
        queue.push(path)
      }
    }
  }
  return { files: [...files], registryDependencies: [...deps].sort() }
}

function writeRegistry(metas: CatalogMeta[]) {
  const owner = new Map<string, string>()
  for (const meta of metas) for (const file of meta.files) if (!owner.has(file)) owner.set(file, meta.name)
  const items = metas
    .filter((meta) => meta.tier !== "foundation")
    .map((meta) => {
      const { files, registryDependencies } = closure(meta, owner)
      return {
        name: meta.name,
        type: meta.tier === "base" ? "registry:ui" : meta.tier === "template" ? "registry:block" : "registry:component",
        title: meta.title,
        description: meta.description,
        dependencies: meta.dependencies ?? [],
        registryDependencies: ["@poteto/utils", ...registryDependencies],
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
  const registry = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "poteto",
    homepage: "https://poteto-ui.dev",
    items: [themeItem(ROOT), utils, ...items],
  }
  writeFileSync(join(ROOT, "registry.json"), `${JSON.stringify(registry, null, 2)}\n`)
}

function writeGenerated(metas: CatalogMeta[]) {
  const loaders = metas
    .flatMap((meta) => meta.demos.map((demo) => `  "${meta.name}/${demo.id}": () => import("./${meta.name}/demos/${demo.id}"),`))
    .join("\n")
  const body = `// Generated by scripts/catalog.ts. Edit src/catalog/<name>/meta.json instead.
import type { ComponentType } from "react"
import type { CatalogMeta } from "./types"

export const catalog: CatalogMeta[] = ${JSON.stringify(metas, null, 2)}

export const demoLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
${loaders}
}
`
  writeFileSync(join(CATALOG, "generated.ts"), body)
}

const problems: Problem[] = []
const metas = readMetas(problems)
validate(metas, problems)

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
  writeRegistry(valid)
  writeGenerated(valid)
}
console.log(`catalog ok: ${valid.length} items, ${valid.reduce((sum, meta) => sum + meta.demos.length, 0)} demos`)
