"use client"

import { FileTextIcon } from "lucide-react"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"

const files = ["roadmap.md", "pricing.csv", "interview-notes.pdf", "brand-guide.pdf", "api-spec.yaml", "q3-metrics.xlsx"]

export default function ComboboxContextFiles() {
  const anchor = useComboboxAnchor()

  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <span className="text-ui font-medium">Context for this chat</span>
      <Combobox multiple autoHighlight items={files} defaultValue={[files[0], files[2]]}>
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) => (
              <>
                {values.map((value) => (
                  <ComboboxChip key={value}>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder={values.length ? "" : "Add files"} aria-label="Add files" />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No file with that name.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                <FileTextIcon />
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
