import { InfoIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AlertDefault() {
  return (
    <Alert className="max-w-md">
      <InfoIcon />
      <AlertTitle>A newer model is available</AlertTitle>
      <AlertDescription>Opus 5.5 is now the default for new chats.</AlertDescription>
    </Alert>
  )
}
