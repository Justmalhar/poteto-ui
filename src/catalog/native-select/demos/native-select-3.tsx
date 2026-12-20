import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function NativeSelectStates() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-card p-5">
      <NativeSelect disabled defaultValue="org" aria-label="Data retention">
        <NativeSelectOption value="org">Set by organization</NativeSelectOption>
      </NativeSelect>
      <NativeSelect aria-invalid defaultValue="" aria-label="Region">
        <NativeSelectOption value="" disabled>Choose a region</NativeSelectOption>
        <NativeSelectOption value="us">United States</NativeSelectOption>
        <NativeSelectOption value="eu">Europe</NativeSelectOption>
      </NativeSelect>
    </div>
  )
}
