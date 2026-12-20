import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

const states = [
  { label: "Queued", value: 0 },
  { label: "Uploading", value: 38 },
  { label: "Done", value: 100 },
  { label: "Preparing", value: null },
]

export default function ProgressStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {states.map((state) => (
        <Progress key={state.label} value={state.value}>
          <ProgressLabel>{state.label}</ProgressLabel>
          {state.value !== null && <ProgressValue />}
        </Progress>
      ))}
    </div>
  )
}
