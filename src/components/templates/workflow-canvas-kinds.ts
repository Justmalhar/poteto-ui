import { RepeatIcon, SparklesIcon, SplitIcon, UserCheckIcon, WrenchIcon, ZapIcon, type LucideIcon } from "lucide-react"
import { nodeName, type WorkflowField, type WorkflowKind, type WorkflowNode, type WorkflowProblem } from "@/components/templates/workflow-canvas-graph"
import { formatCost, formatSeconds, type WorkflowStepRun } from "@/components/templates/workflow-canvas-run"
import { STATUS_LABELS } from "@/components/ui/status-icon"

type KindInfo = { label: string; description: string; icon: LucideIcon; start: Partial<WorkflowNode> }

const KINDS: Record<WorkflowKind, KindInfo> = {
  trigger: { label: "Trigger", description: "Starts the workflow", icon: ZapIcon, start: { name: "New trigger" } },
  model: { label: "Model", description: "Reads, writes or decides", icon: SparklesIcon, start: { name: "New model step" } },
  tool: { label: "Tool", description: "Does one thing in another app", icon: WrenchIcon, start: { name: "New tool step" } },
  condition: {
    label: "Condition",
    description: "Picks one of several branches",
    icon: SplitIcon,
    start: { name: "New condition", branches: [{ id: "a", label: "Yes" }, { id: "b", label: "No" }] },
  },
  approval: { label: "Approval", description: "Waits for a person to choose", icon: UserCheckIcon, start: { name: "Ask a person" } },
  loop: { label: "Loop", description: "Repeats steps until they pass", icon: RepeatIcon, start: { name: "New loop", values: { rounds: "3" } } },
}
const KIND_LIST = Object.keys(KINDS) as WorkflowKind[]

/** The first field of each kind is the line shown under a step's name. */
const DEFAULT_FIELDS: Record<WorkflowKind, WorkflowField[]> = {
  trigger: [
    { id: "when", label: "Starts when", missing: "Choose what starts it", options: ["Form submitted", "Email received", "Webhook called", "Every morning at 9:00"] },
    { id: "source", label: "Where", placeholder: "A form, an inbox or an address" },
  ],
  model: [
    { id: "model", label: "Model", missing: "Choose a model", options: ["Claude Opus 5.6", "Claude Haiku 5.5", "GPT-4.1", "Gemini 2.5 Pro"] },
    { id: "prompt", label: "Instructions", missing: "Write the instructions", multiline: true, placeholder: "What should it do with what it gets?" },
  ],
  tool: [
    { id: "tool", label: "Tool", missing: "Choose a tool", options: ["Company search", "Send email", "Create a CRM task", "Search the web", "Post to Slack"] },
    { id: "input", label: "Gets", placeholder: "What to pass in" },
  ],
  condition: [{ id: "rule", label: "Decides by", missing: "Say what to check", placeholder: "Such as order value" }],
  approval: [
    { id: "person", label: "Who decides", missing: "Choose who decides", options: ["Maya Chen", "Tom Okafor", "Whoever is on call"] },
    { id: "question", label: "Question", missing: "Write the question", multiline: true, placeholder: "What are they choosing?" },
  ],
  loop: [
    { id: "until", label: "Repeats until", missing: "Say when to stop", multiline: true, placeholder: "Such as every link works" },
    { id: "rounds", label: "Most rounds", missing: "Set a limit", options: ["2", "3", "5", "10"] },
  ],
}

type StepLine = { text: string; cost?: string; tone: "quiet" | "warn" | "bad" }

/** The second line of a step: what is wrong, what the run did, or how it is set up. */
function stepLine(node: WorkflowNode, fields: WorkflowField[], running: boolean, run?: WorkflowStepRun, problem?: WorkflowProblem): StepLine {
  if (running) {
    if (!run || run.status === "queued") return { text: "Not reached yet", tone: "quiet" }
    if (run.status === "skipped") return { text: "Skipped", tone: "quiet" }
    if (run.status === "waiting") return { text: `Waiting for ${node.values?.person || "a person"}`, tone: "warn" }
    const parts: string[] = []
    if (run.status === "failed") parts.push(run.attempt ? `Failed after ${run.attempt} ${run.attempt === 1 ? "try" : "tries"}` : "Failed")
    else if (run.status === "cancelled") parts.push("Stopped")
    else if (run.status === "running" && run.attempt && run.attempt > 1) parts.push(`Try ${run.attempt}${run.attempts ? ` of ${run.attempts}` : ""}`)
    if (run.round) parts.push(run.status === "done" ? `${run.round} ${run.round === 1 ? "round" : "rounds"}` : `Round ${run.round}${run.rounds ? ` of ${run.rounds}` : ""}`)
    if (run.status === "done" && run.attempt && run.attempt > 1) parts.push(`${run.attempt} tries`)
    if (run.seconds !== undefined && run.status !== "failed") parts.push(formatSeconds(run.seconds))
    return { text: parts.join(", ") || STATUS_LABELS[run.status], cost: run.cost ? formatCost(run.cost) : undefined, tone: run.status === "failed" ? "bad" : "quiet" }
  }
  if (problem) return { text: problem.text, tone: "warn" }
  return { text: node.values?.[fields[0]?.id] || KINDS[node.kind].label, tone: "quiet" }
}

/** What a screen reader says for a step. */
function stepLabel(node: WorkflowNode, line: StepLine, run: WorkflowStepRun | undefined, leadsTo: string) {
  const status = run ? `${STATUS_LABELS[run.status]}. ` : ""
  return `${nodeName(node)}, ${KINDS[node.kind].label.toLowerCase()}. ${status}${[line.text, line.cost].filter(Boolean).join(", ")}. ${leadsTo}`
}

export { DEFAULT_FIELDS, KINDS, KIND_LIST, stepLabel, stepLine }
export type { StepLine }
