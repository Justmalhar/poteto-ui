import { AgentPlan } from "@/components/ai/agent-plan"

export default function AgentPlanFailed() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-card p-5">
      <AgentPlan
        title="Migrate users to the new auth provider"
        steps={[
          { label: "Export users from the old provider", status: "done", elapsed: 4.2 },
          { label: "Map password hashes to the new format", status: "done", elapsed: 2.8 },
          { label: "Dry run the import on staging", status: "done", elapsed: 18.6 },
          { label: "Import 48,210 users to production", status: "error", elapsed: 63.4 },
          { label: "Switch login to the new provider", status: "pending" },
          { label: "Email users about the change", status: "pending" },
        ]}
      />
      <p className="text-prose font-normal text-foreground">
        The production import stopped at 31,902 users: the provider rate limited the batch endpoint. Nothing was switched over.
      </p>
    </div>
  )
}
