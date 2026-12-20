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
