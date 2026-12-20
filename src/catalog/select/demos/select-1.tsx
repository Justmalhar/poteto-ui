import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const tones = [
  { value: "concise", label: "Concise" },
  { value: "balanced", label: "Balanced" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
]

export default function SelectDefault() {
  return (
    <Select items={tones} defaultValue="balanced">
      <SelectTrigger className="w-48" aria-label="Reply tone">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {tones.map((tone) => (
          <SelectItem key={tone.value} value={tone.value}>
            {tone.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
