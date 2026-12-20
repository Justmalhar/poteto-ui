import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function ButtonGroupSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonGroup>
        <Button variant="outline" size="sm">Day</Button>
        <Button variant="outline" size="sm">Week</Button>
        <Button variant="outline" size="sm">Month</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Day</Button>
        <Button variant="outline">Week</Button>
        <Button variant="outline">Month</Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" className="w-36">
        <Button variant="outline">Edit</Button>
        <Button variant="outline">Retry</Button>
        <Button variant="outline">Delete</Button>
      </ButtonGroup>
    </div>
  )
}
