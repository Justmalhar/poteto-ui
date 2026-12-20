import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const languages = ["TypeScript", "Python", "Rust", "Go", "Swift", "Kotlin", "SQL", "Bash"]

export default function ComboboxDefault() {
  return (
    <Combobox items={languages}>
      <ComboboxInput placeholder="Code block language" className="w-60" aria-label="Code block language" />
      <ComboboxContent>
        <ComboboxEmpty>No language matches.</ComboboxEmpty>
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
