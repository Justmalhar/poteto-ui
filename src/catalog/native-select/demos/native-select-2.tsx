import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"

export default function NativeSelectSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-card p-5">
      <NativeSelect size="sm" defaultValue="en" aria-label="Reply language">
        <NativeSelectOption value="en">English</NativeSelectOption>
        <NativeSelectOption value="hi">Hindi</NativeSelectOption>
        <NativeSelectOption value="gu">Gujarati</NativeSelectOption>
      </NativeSelect>
      <NativeSelect defaultValue="sonnet" aria-label="Model">
        <NativeSelectOptGroup label="Fast">
          <NativeSelectOption value="haiku">Haiku 5.5</NativeSelectOption>
          <NativeSelectOption value="sonnet">Sonnet 5.5</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Deep">
          <NativeSelectOption value="opus">Opus 5.5</NativeSelectOption>
          <NativeSelectOption value="fable">Fable 5.2</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </div>
  )
}
