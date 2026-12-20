import { AutonomyDial } from "@/components/ai/autonomy-dial"

export default function AutonomyDialNarrow() {
  return (
    <div className="w-full max-w-[300px]">
      <AutonomyDial
        defaultValue="full-auto"
        actions={[
          { id: "spend", label: "Spend money" },
          { id: "email", label: "Send email" },
          { id: "share", label: "Share documents" },
        ]}
        defaultLocked={["spend", "email", "share"]}
      />
    </div>
  )
}
