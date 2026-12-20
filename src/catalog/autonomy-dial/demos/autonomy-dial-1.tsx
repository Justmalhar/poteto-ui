import { AutonomyDial } from "@/components/ai/autonomy-dial"

const ACTIONS = [
  { id: "push", label: "Push to a remote", description: "git push and force push" },
  { id: "delete", label: "Delete files", description: "Anything outside the scratch folder" },
  { id: "install", label: "Install packages", description: "New dependencies in package.json" },
  { id: "network", label: "Call external APIs", description: "Requests to hosts not on the allow list" },
]

export default function AutonomyDialSettings() {
  return (
    <div className="w-full max-w-[480px]">
      <AutonomyDial actions={ACTIONS} defaultLocked={["push", "delete"]} />
    </div>
  )
}
