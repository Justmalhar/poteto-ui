import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

export default function ProgressSegments() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 rounded-lg bg-card p-5">
      <Progress value={3} max={5} segments={5} getAriaValueText={() => "Step 3 of 5"}>
        <ProgressLabel>Setting up your workspace</ProgressLabel>
        <ProgressValue>{() => "Step 3 of 5"}</ProgressValue>
      </Progress>
      <Progress value={62} threshold={80} thresholdLabel="Warns at $80">
        <ProgressLabel>Spent this month</ProgressLabel>
        <ProgressValue>{() => "$62 of $100"}</ProgressValue>
      </Progress>
      <Progress value={91} threshold={80} thresholdLabel="Compacts at 160k" getAriaValueText={() => "182k of 200k tokens, past the mark at 160k"}>
        <ProgressLabel>Context used</ProgressLabel>
        <ProgressValue>{() => "182k of 200k"}</ProgressValue>
      </Progress>
    </div>
  )
}
