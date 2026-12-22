import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const retention = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "forever", label: "Keep forever" },
]

export default function SelectStates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-ui font-medium">Delete chats after</span>
        <Select items={retention}>
          <SelectTrigger className="w-full" aria-invalid aria-label="Delete chats after">
            <SelectValue placeholder="Choose a period" />
          </SelectTrigger>
          <SelectContent>
            {retention.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-caption text-destructive-ink">Pick a period to continue.</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-ui font-medium text-muted-foreground">Workspace region</span>
        <Select items={[{ value: "eu", label: "Europe" }]} defaultValue="eu" disabled>
          <SelectTrigger className="w-full" aria-label="Workspace region">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="eu">Europe</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
