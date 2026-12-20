import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

export default function ProgressDefault() {
  return (
    <Progress value={64} className="max-w-sm">
      <ProgressLabel>Indexing files</ProgressLabel>
      <ProgressValue />
    </Progress>
  )
}
