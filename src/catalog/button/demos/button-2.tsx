import { ArrowUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
      </div>
      <div className="flex items-center gap-2">
        <Button size="icon-xs" aria-label="Send"><ArrowUpIcon /></Button>
        <Button size="icon-sm" aria-label="Send"><ArrowUpIcon /></Button>
        <Button size="icon" aria-label="Send"><ArrowUpIcon /></Button>
        <Button size="icon-lg" aria-label="Send"><ArrowUpIcon /></Button>
      </div>
    </div>
  )
}
