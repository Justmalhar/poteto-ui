import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

function Items() {
  return (
    <>
      <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon /></ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon /></ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon /></ToggleGroupItem>
    </>
  )
}

export default function ToggleGroupSizesOutline() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-card p-5">
      <ToggleGroup size="sm" defaultValue={["left"]} aria-label="Small alignment"><Items /></ToggleGroup>
      <ToggleGroup size="lg" defaultValue={["center"]} aria-label="Large alignment"><Items /></ToggleGroup>
      <ToggleGroup variant="outline" defaultValue={["right"]} aria-label="Outline alignment"><Items /></ToggleGroup>
    </div>
  )
}
