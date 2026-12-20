import { CopyIcon, DownloadIcon, ShareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function ButtonGroupOutline() {
  return (
    <ButtonGroup aria-label="Conversation actions">
      <Button variant="outline">
        <CopyIcon data-icon="inline-start" />
        Copy
      </Button>
      <Button variant="outline">
        <ShareIcon data-icon="inline-start" />
        Share
      </Button>
      <Button variant="outline">
        <DownloadIcon data-icon="inline-start" />
        Export
      </Button>
    </ButtonGroup>
  )
}
