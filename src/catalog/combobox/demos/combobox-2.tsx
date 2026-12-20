import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const prompts = [
  "Explain like I'm new to this",
  "Rewrite in plain English",
  "Turn into a checklist",
  "Find the weakest argument",
  "Translate to French",
]

export default function ComboboxClearable() {
  return (
    <Combobox items={prompts} defaultValue={prompts[1]}>
      <ComboboxInput showClear placeholder="Saved prompt" className="w-72" aria-label="Saved prompt" />
      <ComboboxContent>
        <ComboboxEmpty>No saved prompt matches.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
