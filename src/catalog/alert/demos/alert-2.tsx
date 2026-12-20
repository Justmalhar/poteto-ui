import { CircleAlertIcon, CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AlertStatus() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Upload failed</AlertTitle>
        <AlertDescription>report.pdf is over the 30 MB limit.</AlertDescription>
      </Alert>
      <Alert variant="warn">
        <TriangleAlertIcon />
        <AlertTitle>Approaching your rate limit</AlertTitle>
        <AlertDescription>12 messages left until 6:00 PM.</AlertDescription>
      </Alert>
      <Alert variant="ok">
        <CircleCheckIcon />
        <AlertTitle>Export ready</AlertTitle>
        <AlertDescription>Your chat history was saved as a ZIP.</AlertDescription>
      </Alert>
    </div>
  )
}
