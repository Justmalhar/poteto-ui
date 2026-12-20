import { FolderGitIcon, GlobeIcon, MailIcon } from "lucide-react"
import { PermissionRequest } from "@/components/ai/permission-request"

export default function PermissionRequestRecords() {
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-2">
      <PermissionRequest
        agent="Researcher"
        icon={<GlobeIcon />}
        action="Browse the web"
        reason="To check current pricing pages."
        scope={["web.fetch"]}
        defaultDecision="hour"
      />
      <PermissionRequest
        agent="Release bot"
        icon={<FolderGitIcon />}
        action="Push to the main branch"
        reason="To publish the changelog."
        scope={["repo.contents.write"]}
        defaultDecision="always"
      />
      <PermissionRequest
        agent="Inbox helper"
        icon={<MailIcon />}
        action="Send email as you"
        reason="To reply to three vendors."
        scope={["mail.send"]}
        defaultDecision="deny"
      />
    </div>
  )
}
