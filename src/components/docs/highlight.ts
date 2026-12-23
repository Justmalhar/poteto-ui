import { getShadcnCommand, INSTALL_MANAGERS } from "@/components/sections/install-command-data"
import type { InstallCommand } from "./install-tabs"
import { cacheLife } from "next/cache"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { codeToHtml } from "shiki"
import { compactHighlight } from "./code-colors"

// Source only changes with a deploy, so the default 15 minute lifetime would just make pages go stale.
export async function readSource(path: string) {
  "use cache"
  cacheLife("max")
  return readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8")
}

export async function highlight(code: string, lang = "tsx") {
  "use cache"
  cacheLife("max")
  const html = await codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark-default" },
    defaultColor: false,
  })
  return compactHighlight(html)
}

// Import lines for every component file an item ships, from each file's `export { ... }` value list.
// Sample data files and hooks are internals of the demo, not part of the usage.
export function usageSnippet(sources: { path: string; code: string }[]) {
  return sources
    .filter((source) => source.path.startsWith("src/components/") && !/(-data\.tsx?|\/use-[^/]+)$/.test(source.path))
    .map((source) => {
      const names = [...source.code.matchAll(/^export \{([^}]+)\}/gm)]
        .flatMap((match) => match[1].split(","))
        .map((name) => name.trim())
        .filter(Boolean)
      const specifier = source.path.replace(/^src\//, "@/").replace(/\.tsx?$/, "")
      return names.length ? `import { ${names.join(", ")} } from "${specifier}"` : null
    })
    .filter(Boolean)
    .join("\n")
}

export async function commandsFor(args: string): Promise<InstallCommand[]> {
  return Promise.all(
    INSTALL_MANAGERS.map(async ({ id }) => {
      const code = getShadcnCommand(args, id)
      return { manager: id, code, html: await highlight(code, "bash") }
    })
  )
}
