import { AgentThinking } from "@/components/ai/agent-thinking"

export default function AgentThinkingVariants() {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-5">
      <AgentThinking variant="wave" label="Thinking" />
      <AgentThinking variant="orbit" label="Searching the docs" />
      <AgentThinking variant="pulse" label="Reading 4 sources" />
      <AgentThinking variant="bars" label="Listening" />
    </div>
  )
}
