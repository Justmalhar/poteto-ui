"use client"

import { FileTextIcon, SmartphoneIcon, TerminalIcon, WaypointsIcon } from "lucide-react"
import { IntegrationDiagram, type IntegrationEvent, type IntegrationNode } from "@/components/sections/integration-diagram"
import { ProviderIcon } from "@/components/ai/icons"

const apps: IntegrationNode[] = [
  { id: "mobile", name: "Mobile app", detail: "Short questions", icon: <SmartphoneIcon /> },
  { id: "reports", name: "Report builder", detail: "Long documents", icon: <FileTextIcon /> },
  { id: "cli", name: "Internal CLI", detail: "Code", icon: <TerminalIcon /> },
]

const models: IntegrationNode[] = [
  { id: "claude", name: "Claude", icon: <ProviderIcon provider="claude" /> },
  { id: "openai", name: "OpenAI", icon: <ProviderIcon provider="openai" /> },
  { id: "gemini", name: "Gemini", icon: <ProviderIcon provider="gemini" /> },
  { id: "deepseek", name: "DeepSeek", icon: <ProviderIcon provider="deepseek" /> },
]

const events: IntegrationEvent[] = [
  { node: "mobile", direction: "in", label: "Question", hub: "Picking a route" },
  { node: "gemini", direction: "out", label: "Request", hub: "Sent" },
  { node: "gemini", direction: "in", label: "Answer", hub: "Answer received", status: "done" },
  { node: "reports", direction: "in", label: "90 page PDF", hub: "Picking a route" },
  { node: "claude", direction: "out", label: "Request", hub: "Sent" },
  { node: "claude", direction: "in", label: "Summary", hub: "Answer received", status: "done" },
  { node: "cli", direction: "in", label: "Failing test", hub: "Picking a route" },
  { node: "openai", direction: "out", label: "Request", hub: "Sent" },
  { node: "openai", direction: "in", label: "Patch", hub: "Answer received", status: "done" },
  { node: "deepseek", direction: "out", label: "Same prompt", hub: "Comparing two answers" },
]

export default function IntegrationDiagramGateway() {
  return (
    <IntegrationDiagram
      eyebrow="Gateway"
      title="One key, every model."
      description="Your apps send one request. The gateway picks where it goes."
      hub={{ name: "Gateway", icon: <WaypointsIcon /> }}
      sources={apps}
      targets={models}
      sourcesLabel="Your apps"
      targetsLabel="Models"
      events={events}
    />
  )
}
