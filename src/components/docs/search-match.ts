// The everyday words people search for when a title or description does not use them.
export const ALIASES: Record<string, string> = {
  attachments: "file upload dropzone",
  "alert-dialog": "modal confirm",
  badge: "tag chip pill",
  "breakdown-chart": "bar graph",
  carousel: "slider slideshow",
  chart: "graph plot bar line area pie",
  combobox: "autocomplete typeahead",
  command: "palette cmdk",
  composer: "chat input prompt box message field",
  "data-table": "data grid",
  "date-range-picker": "calendar",
  dialog: "modal popup",
  drawer: "bottom sheet",
  "dropdown-menu": "action menu",
  field: "form",
  kbd: "keyboard shortcut",
  message: "chat bubble",
  "model-picker": "llm selector",
  "navigation-menu": "navbar header",
  popover: "popup",
  "question-flow": "stepper wizard",
  select: "dropdown",
  separator: "divider",
  sheet: "side panel",
  "sign-in": "login log in register auth",
  skeleton: "loading placeholder",
  spinner: "loading loader",
  "stat-card": "kpi metric",
  switch: "toggle",
  thread: "message list chat log",
  toast: "notification snackbar",
  "trend-chart": "graph line",
  typography: "fonts text",
  "typing-indicator": "loading dots",
}

// Hyphens read as spaces, so "tool-call" also finds Tool Call.
const normalise = (text: string) => text.toLowerCase().replace(/-/g, " ").trim()

// Ranks title, then alias, then description. Words match from their start, so "graph" finds Chart
// before Typography. Every typed word must match, in any order.
export function searchScore(value: string, search: string, keywords: string[] = []) {
  const query = normalise(search)
  const words = query.split(/\s+/)
  const [title = normalise(value), ...rest] = keywords.map(normalise)
  const alias = ALIASES[value] ?? ""
  const matches = (text: string) => words.every((word) => ` ${text}`.includes(` ${word}`))
  if (title === query) return 1
  if (title.startsWith(query)) return 0.9
  if (matches(title)) return 0.8
  if (matches(`${title} ${alias}`)) return 0.7
  if (matches([title, alias, ...rest].join(" "))) return 0.4
  return title.includes(query) ? 0.2 : 0
}
