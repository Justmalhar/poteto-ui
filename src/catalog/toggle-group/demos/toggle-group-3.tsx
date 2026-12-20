import { BoldIcon, CodeIcon, ItalicIcon } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function ToggleGroupMultipleDisabled() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-card p-5">
      <ToggleGroup multiple defaultValue={["bold", "code"]} aria-label="Formatting">
        <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon /></ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon /></ToggleGroupItem>
        <ToggleGroupItem value="code" aria-label="Code"><CodeIcon /></ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup disabled defaultValue={["auto"]} aria-label="Locked mode">
        <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
        <ToggleGroupItem value="manual">Manual</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
