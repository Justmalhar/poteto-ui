import { SITE_URL } from "@/app/_brand/site"

// The server's address and what each tool is for, as plain data, so the docs page can print it without the tools.
export const MCP_NAME = "poteto-ui"
export const MCP_URL = `${SITE_URL}/mcp`

export const TOOL_SUMMARIES = {
  search_components: "Describe what you need in a sentence and get the eight closest matches.",
  get_component: "One component in full: install command, import, props, example code and the templates that use it.",
  list_components: "Every name with one line each, for all tiers or one.",
  get_setup: "The setup a project needs once, before its first component.",
  get_design_rules: "Colors, type, radii, motion and accessibility rules for the markup you write around the components.",
} as const

export type ToolName = keyof typeof TOOL_SUMMARIES
