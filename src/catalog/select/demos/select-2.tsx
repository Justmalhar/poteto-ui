import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "ja", label: "Japanese" },
]

export default function SelectSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Select items={languages} defaultValue="en">
        <SelectTrigger className="w-40" aria-label="Reply language, default size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {languages.map((l) => (
            <SelectItem key={l.value} value={l.value}>
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select items={languages} defaultValue="ja">
        <SelectTrigger size="sm" className="w-36" aria-label="Reply language, small size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {languages.map((l) => (
            <SelectItem key={l.value} value={l.value}>
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
