import type { CatalogMeta } from "@/catalog/types"
import { readSource, usageSnippet } from "./highlight"
import { findItem } from "./nav"

// What a component page says, as plain data. The HTML page and its Markdown version both start here.
export async function loadItem(item: CatalogMeta) {
  const [demos, sources] = await Promise.all([
    Promise.all(item.demos.map(async (demo) => ({ ...demo, code: await readSource(`src/catalog/${item.name}/demos/${demo.id}.tsx`) }))),
    Promise.all(item.files.map(async (path) => ({ path, code: await readSource(path) }))),
  ])
  const installable = item.tier !== "foundation"
  // The first file is the component. Any other file is a helper, unless a demo imports it too.
  const usedInDemos = (path: string) => demos.some((demo) => demo.code.includes(`"${path.replace("src/", "@/").replace(/\.tsx?$/, "")}"`))
  return {
    demos,
    sources,
    installable,
    imports: installable ? usageSnippet(sources.filter((source, index) => index === 0 || usedInDemos(source.path))) : "",
    requires: (item.registryDependencies ?? []).flatMap((dep) => findItem(dep.replace("@poteto/", "")) ?? []),
  }
}
