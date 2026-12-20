import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const voices = [
  { value: "ember", label: "Ember" },
  { value: "willow", label: "Willow" },
  { value: "atlas", label: "Atlas" },
  { value: "slate", label: "Slate" },
  { value: "custom", label: "My cloned voice" },
]

export default function SelectGroups() {
  return (
    <Select items={voices} defaultValue="willow">
      <SelectTrigger className="w-52" aria-label="Voice">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Warm</SelectLabel>
          <SelectItem value="ember">Ember</SelectItem>
          <SelectItem value="willow">Willow</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Neutral</SelectLabel>
          <SelectItem value="atlas">Atlas</SelectItem>
          <SelectItem value="slate">Slate</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Yours</SelectLabel>
          <SelectItem value="custom" disabled>
            My cloned voice
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
