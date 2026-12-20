import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function NativeSelectDefault() {
  return (
    <div className="rounded-lg bg-card p-5">
      <NativeSelect defaultValue="opus" aria-label="Model">
        <NativeSelectOption value="fable">Fable 5.2</NativeSelectOption>
        <NativeSelectOption value="opus">Opus 5.5</NativeSelectOption>
        <NativeSelectOption value="sonnet">Sonnet 5.5</NativeSelectOption>
        <NativeSelectOption value="haiku">Haiku 5.5</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}
