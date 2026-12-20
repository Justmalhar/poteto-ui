import { InfoIcon, WifiOffIcon } from "lucide-react"
import { Alert, AlertTitle } from "@/components/ui/alert"

export default function AlertTitleOnly() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Alert>
        <InfoIcon />
        <AlertTitle>This chat is shared with your team.</AlertTitle>
      </Alert>
      <Alert variant="destructive">
        <WifiOffIcon />
        <AlertTitle>You are offline. Messages will send when you reconnect.</AlertTitle>
      </Alert>
    </div>
  )
}
