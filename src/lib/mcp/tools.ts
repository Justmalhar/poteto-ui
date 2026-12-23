import { z } from "zod"
import { catalog } from "@/catalog/generated"
import { isScreen, TIER_LABELS, TIER_ORDER, type CatalogMeta } from "@/catalog/types"
import { readSource } from "@/components/docs/highlight"
import { pageMarkdown } from "@/components/docs/markdown"
import { byCategory, findItem, navGroups } from "@/components/docs/nav"
import type { ToolName } from "./about"
import { searchCatalog } from "./search"

export const INSTRUCTIONS = `Poteto UI is a shadcn registry of React components for AI chat interfaces: threads, composers, tool calls and approvals, agent views, answer cards, dashboards, full page templates and marketing sections. The shadcn CLI copies the source into the project, so there is no poteto package to import.

Use this server when a project has "@poteto" in components.json, or when someone asks for chat, assistant or agent UI in a React and Tailwind app.

1. Call get_setup once if components.json has no "@poteto" registry.
2. Call search_components with what the user needs, in plain words. A template that already is the screen beats building it from parts.
3. Call get_component for every item you will use, before you write code. Props are not the ones you know from other libraries.
4. Run the install command it returns, then import from the paths it shows. If you have no terminal to answer questions in, commit first and add --yes --overwrite: without them the CLI stops at the first file that differs, skips the rest and still exits 0. Then read the diff and restore any edit it replaced. Type check when you finish.
5. Call get_design_rules before you write markup of your own around the components.`

const tier = z.enum(TIER_ORDER).optional()
const TIERS = TIER_ORDER.map((id) => `${id} (${TIER_LABELS[id].title})`).join(", ")

const line = (item: CatalogMeta) => `- ${item.name}${isScreen(item) ? " (full screen)" : ""}: ${item.description}`

// "@poteto/tool-approval", "ToolApproval" and "Tool Approval" all mean tool-approval.
const toSlug = (name: string) =>
  name.trim().replace(/^@poteto\//, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase()

type Result = string | { error: string }
type Tool<Input extends z.ZodType> = { title: string; description: string; input: Input; run: (input: z.infer<Input>) => Result | Promise<Result> }
const tool = <Input extends z.ZodType>(definition: Tool<Input>) => definition

// Input only ever picks an entry of the catalog. No path, address or code is built from it.
export const TOOLS = {
  search_components: tool({
    title: "Search components",
    description:
      "Find Poteto UI components by need. Start here for any UI task. Describe one need per call in plain words, such as \"ask before the agent runs a command\" or \"full chat page with history\". Returns up to 8 names, best first, each with one line. Items marked (full screen) are finished pages. Follow up with get_component for the ones you pick.",
    input: z.strictObject({
      query: z.string().trim().min(2).max(200).describe("What the user needs to see or do, in plain words. Not a component name you are guessing at."),
      tier: tier.describe(`Only search one tier: ${TIERS}. Leave out unless the user asked for that kind.`),
    }),
    run: ({ query, tier }) => {
      const items = searchCatalog(query, 8, tier)
      if (!items.length) return `Nothing matches that. Try other words${tier ? ", or leave out the tier" : ""}, or call list_components to read every name.`
      return `${items.map((item) => `${line(item)} [${TIER_LABELS[item.tier].title}, ${item.category}]`).join("\n")}\n\nCall get_component with a name for its install command, props and example code.`
    },
  }),
  get_component: tool({
    title: "Get a component",
    description:
      "Read one Poteto UI component before you use it: the install command, the files it adds, the import line, every prop with its type and default, working example code, and the templates that already use it. Call it for each component you will import. Do not guess props or copy them from shadcn, AI Elements or assistant-ui.",
    input: z.strictObject({
      name: z.string().trim().regex(/^[@/\w -]{2,64}$/, "Use a name from search_components, such as tool-approval").describe("A name from search_components or list_components, such as tool-approval"),
    }),
    run: async ({ name }) => {
      const slug = toSlug(name)
      const item = findItem(slug)
      if (!item) {
        const near = searchCatalog(slug, 5).map(line)
        return { error: `There is no component named ${slug}. ${near.length ? `Closest names:\n${near.join("\n")}` : "Call search_components with what you need."}` }
      }
      const users = catalog.filter((other) => other.registryDependencies?.includes(`@poteto/${item.name}`))
      const page = (await pageMarkdown(`/components/${item.name}`)) ?? ""
      return users.length ? `${page}\n\n## Used by\n\nRead one of these to see it composed with others.\n\n${users.slice(0, 8).map(line).join("\n")}` : page
    },
  }),
  list_components: tool({
    title: "List components",
    description:
      "List every Poteto UI component, template, dashboard and section by name with one line each, grouped by tier and category. Use it to see what exists or when search misses. For a specific need, search_components is shorter.",
    input: z.strictObject({ tier: tier.describe(`One tier: ${TIERS}. Leave out for all of them.`) }),
    run: ({ tier }) =>
      navGroups()
        .filter((group) => !tier || group.tier === tier)
        .map((group) => `## ${group.title}\n\n${group.blurb}\n\n${byCategory(group.items).map((run) => `${run.category}\n${run.items.map(line).join("\n")}`).join("\n\n")}`)
        .join("\n\n"),
  }),
  get_setup: tool({
    title: "Get setup steps",
    description:
      "Get the one-time setup for Poteto UI: the registry entry, the theme, the fonts and the cn helper. Call it before the first install in a project, or when components render without styles. Skip it when components.json already lists \"@poteto\".",
    input: z.strictObject({}),
    run: async () => (await pageMarkdown("/docs/installation")) ?? "",
  }),
  get_design_rules: tool({
    title: "Get design rules",
    description:
      "Get the rules that keep your own markup consistent with Poteto UI: the color and grey utilities, radii, type scale, motion, accessibility and a do and don't list. Call it before you write layout or custom elements around the components, or change their look.",
    input: z.strictObject({}),
    run: async () => {
      const [theming, spec] = await Promise.all([pageMarkdown("/docs/theming"), readSource("DESIGN.md")])
      const section = (title: string) => spec.match(new RegExp(`^## \\d+\\. ${title}\\n[\\s\\S]*?(?=\\s+---\\n)`, "m"))?.[0].replace(/^## \d+\. /, "## ")
      return [theming, section("Do and don't"), section("Accessibility")].filter(Boolean).join("\n\n")
    },
  }),
} satisfies Record<ToolName, unknown>
