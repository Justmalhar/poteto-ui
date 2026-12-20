import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const agents = ["Research assistant", "Code reviewer", "Support triage"]

export default function ComboboxDisabled() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5">
      <span className="text-ui font-medium text-muted-foreground">Hand off to agent</span>
      <Combobox items={agents} defaultValue={agents[0]} disabled>
        <ComboboxInput disabled placeholder="Choose an agent" className="w-full" aria-label="Hand off to agent" />
        <ComboboxContent>
          <ComboboxEmpty>No agent found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <span className="text-caption text-muted-foreground">Handoff is paused while a run is in progress.</span>
    </div>
  )
}
