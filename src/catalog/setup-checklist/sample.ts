import type { SetupStep } from "@/components/dashboard/setup-checklist"

export const STEPS: SetupStep[] = [
  { id: "model", title: "Connect a model", status: "done", proof: "Answered in 0.8 s", detail: "Paste a key from your provider. We send one short message to test it.", action: "Test the key", minutes: 1 },
  { id: "job", title: "Say what it does", status: "done", proof: "Support for Northwind Care", detail: "One or two sentences are enough. You can change them later.", action: "Write the job", minutes: 2 },
  { id: "know", title: "Give it something to read", status: "todo", detail: "Point it at your help center. It is done when the agent has read at least one page.", action: "Read help.northwindcare.com", minutes: 3 },
  { id: "slack", title: "Connect Slack", status: "waiting", waitingFor: "Dana Whitfield", detail: "Only a Slack admin can approve the app. Dana got the request yesterday. You can carry on without it.", action: "Ask someone else" },
  { id: "try", title: "Ask it a real question", status: "todo", detail: "It is done when the agent answers with a source from your own pages.", action: "Open a test chat", minutes: 2 },
  { id: "team", title: "Invite a teammate", status: "todo", optional: true, detail: "Someone else will ask questions you did not think of.", action: "Invite", minutes: 1 },
]
