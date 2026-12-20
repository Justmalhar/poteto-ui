import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function NativeSelectSettingsRow() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-lg bg-card p-5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor="native-select-4" className="text-ui font-medium text-foreground">Reasoning effort</label>
        <p className="text-caption text-muted-foreground">Higher effort thinks longer before replying.</p>
      </div>
      <NativeSelect id="native-select-4" size="sm" defaultValue="medium" className="shrink-0">
        <NativeSelectOption value="low">Low</NativeSelectOption>
        <NativeSelectOption value="medium">Medium</NativeSelectOption>
        <NativeSelectOption value="high">High</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}
