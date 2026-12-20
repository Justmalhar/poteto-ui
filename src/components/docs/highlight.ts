import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { codeToHtml } from "shiki"

export async function readSource(path: string) {
  "use cache"
  return readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8")
}

export async function highlight(code: string, lang = "tsx") {
  "use cache"
  return codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark-default" },
    defaultColor: false,
  })
}

// Import lines for every file an item ships, from each file's `export { ... }` value list.
export function usageSnippet(sources: { path: string; code: string }[]) {
  return sources
    .filter((source) => source.path.startsWith("src/components/"))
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
