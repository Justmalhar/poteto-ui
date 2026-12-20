import { DatabaseIcon, FileTextIcon, GlobeIcon, MailIcon, SearchIcon } from "lucide-react"
import { ToolCall } from "@/components/ai/tool-call"

export default function ToolCallStatuses() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <ToolCall name="Read file" icon={<FileTextIcon />} description="src/billing/invoice.ts" status="pending" />
      <ToolCall name="Fetch page" icon={<GlobeIcon />} description="stripe.com/docs/billing/proration" status="running" />
      <ToolCall name="Send email" icon={<MailIcon />} description="To finance@acme.co" status="awaiting-approval" />
      <ToolCall name="Search docs" icon={<SearchIcon />} description="proration on seat changes" status="done" duration={1.4} />
      <ToolCall name="Query database" icon={<DatabaseIcon />} description="invoices for March" status="error" />
    </div>
  )
}
