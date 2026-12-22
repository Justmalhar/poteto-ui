import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/app/_brand/site"
import { TIER_LABELS, type CatalogMeta } from "@/catalog/types"
import { getInstallCommand, INSTALL_MANAGERS } from "@/components/sections/install-command-data"
import { GUIDES } from "./guides"
import { guideMarkdown } from "./guide-markdown"
import { loadItem } from "./item-source"
import { fence, inlineCode, markdownLink, plain, table } from "./markdown-format"
import { byCategory, catalogNeighbours, navGroups, type NavGroup } from "./nav"
import { findPage, type SitePage } from "./pages"

const [bun, ...others] = INSTALL_MANAGERS
const RUNNERS = `Commands use ${bun.label}. Instead of \`${bun.runner}\`, use ${others.map((manager) => `\`${manager.runner}\` with ${manager.label}`).join(", ")}.`

const join = (parts: (string | number | boolean | undefined)[]) => parts.filter(Boolean).join("\n\n")
const linkLine = ({ title, path, description }: Pick<SitePage, "title" | "path" | "description">) => `- ${markdownLink(title, path)}: ${description}`
const itemLine = (item: CatalogMeta) => linkLine({ ...item, path: `/components/${item.name}` })
const itemLinks = (items: CatalogMeta[]) => items.map((item) => markdownLink(item.title, `/components/${item.name}`)).join(", ")

// A page on its own says how to run the command and where to go next. In a file of many pages that would only repeat.
async function itemMarkdown(item: CatalogMeta, { alone, examples }: { alone: boolean; examples: boolean }) {
  const { demos, sources, installable, imports, requires } = await loadItem(item)
  const { previous, next } = catalogNeighbours(item.name)
  const dependencies = item.dependencies ?? []
  return join([
    `# ${item.title}`,
    item.lead,
    `Part of ${TIER_LABELS[item.tier].title}, ${item.category}. Live page: ${SITE_URL}/components/${item.name}`,
    installable &&
      join([
        "## Install",
        fence(getInstallCommand(item.name), "bash"),
        alone && `${RUNNERS} The first Poteto component in a project needs the setup in ${markdownLink("Installation", "/docs/installation")}.`,
      ]),
    installable &&
      [
        `- Files: ${sources.map((source) => inlineCode(source.path.replace(/^src\//, ""))).join(", ")}`,
        `- npm packages: ${dependencies.length ? dependencies.map(inlineCode).join(", ") : "none"}`,
        `- Poteto items the command adds: ${requires.length ? itemLinks(requires) : "none"}`,
        `- Component source as JSON: ${SITE_URL}/r/${item.name}.json`,
      ].join("\n"),
    imports && join(["## Usage", fence(imports, "tsx")]),
    item.props?.length &&
      join([
        "## Props",
        table(
          ["Prop", "Type", "Default", "Description"],
          item.props.map((prop) => [inlineCode(prop.name), inlineCode(prop.type), prop.default == null ? "None" : inlineCode(prop.default), plain(prop.description)])
        ),
      ]),
    examples && demos.length > 0 && join(["## Examples", ...demos.map((demo) => join([`### ${demo.title}`, `${demo.description}.`, fence(demo.code, "tsx")]))]),
    alone && (previous || next) && join(["## Related", [previous, next].flatMap((other) => (other ? [itemLine(other)] : [])).join("\n")]),
  ])
}

const groupLines = (group: NavGroup) => group.items.map(itemLine).join("\n")

function indexMarkdown(page: Extract<SitePage, { kind: "index" }>) {
  const groups = navGroups()
  const group = groups.find((entry) => entry.tier === page.tier)
  return join([
    `# ${page.title}`,
    page.summary,
    ...(group
      ? byCategory(group.items).map((run) => join([`## ${run.category}`, run.items.map(itemLine).join("\n")]))
      : groups.map((entry) => join([`## ${entry.title}`, entry.blurb, groupLines(entry)]))),
  ])
}

export async function pageMarkdown(path: string) {
  const page = findPage(path)
  if (!page) return null
  if (page.kind === "item") return itemMarkdown(page.item, { alone: true, examples: true })
  if (page.kind === "index") return indexMarkdown(page)
  const guide = await guideMarkdown(path)
  return guide.includes(bun.runner) ? join([guide, RUNNERS]) : guide
}

// The setup commands, read out of the installation guide so that llms.txt never disagrees with it.
async function setupSteps() {
  const guide = await guideMarkdown("/docs/installation")
  return guide
    .split(/^## /m)
    .slice(1)
    .flatMap((section) => {
      const command = section.match(/```bash\n([\s\S]*?)\n```/)?.[1]
      return command ? [`${section.split("\n")[0]}: \`${command}\``] : []
    })
    .map((step, index) => `${index + 1}. ${step}`)
    .join("\n")
}

// https://llmstxt.org: a title, a summary, free text without headings, then sections of links.
export async function llmsTxt() {
  return join([
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    "Start here if you are a coding agent. Poteto UI is a shadcn registry, not an npm package: the shadcn CLI copies the source of each component into the project. Run the setup once, in the root of a Next.js app with Tailwind CSS 4.",
    await setupSteps(),
    `${RUNNERS} ${markdownLink("Installation", "/docs/installation")} covers fonts and how to keep an existing theme.`,
    `To add a component later, run \`${getInstallCommand("<name>")}\`. The name is the last part of its address below. Read the page of a component before you use it: it has the import, the props and working examples. Prefer a finished template or block over building the same screen from parts.`,
    join(["## Guides", GUIDES.map((guide) => linkLine({ ...guide, path: guide.href })).join("\n")]),
    ...navGroups().map((group) => join([`## ${group.title}`, groupLines(group)])),
    join([
      "## Optional",
      [
        `- [All pages in one file](${SITE_URL}/llms-full.txt): Every page without its example code`,
        ...navGroups().map((group) => `- [${group.title} in one file](${SITE_URL}/llms-full/${group.tier}.txt): Every ${group.title} page with its example code`),
        `- [Agent skill](${SITE_URL}/skill.md): How to pick, install and compose Poteto components`,
        `- [Registry index](${SITE_URL}/r/registry.json): The shadcn registry, for the shadcn CLI and MCP server`,
      ].join("\n"),
    ]),
  ])
}

const SEPARATOR = "\n\n---\n\n"

// Every page. The example code is most of the text, so it lives in one file per tier (tierFullText).
export async function llmsFullText() {
  const groups = navGroups()
  const pages = await Promise.all([
    ...GUIDES.map((guide) => guideMarkdown(guide.href)),
    ...groups.flatMap((group) => group.items.map((item) => itemMarkdown(item, { alone: false, examples: false }))),
  ])
  return [
    join([
      `# ${SITE_NAME}`,
      `> ${SITE_DESCRIPTION}`,
      "Every page of the docs, without the example code. The same pages with their examples, one file per tier:",
      groups.map((group) => `- [${group.title}](${SITE_URL}/llms-full/${group.tier}.txt)`).join("\n"),
      RUNNERS,
    ]),
    ...pages,
  ].join(SEPARATOR)
}

export async function tierFullText(tier: string) {
  const group = navGroups().find((entry) => entry.tier === tier)
  if (!group) return null
  const pages = await Promise.all(group.items.map((item) => itemMarkdown(item, { alone: false, examples: true })))
  return [join([`# ${SITE_NAME}: ${group.title}`, `> ${group.blurb}`, RUNNERS]), ...pages].join(SEPARATOR)
}
