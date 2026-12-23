"use client"

import * as React from "react"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipList,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxCreateItem,
  ComboboxItem,
  ComboboxList,
  useComboboxAnchor,
  withNewItem,
} from "@/components/ui/combobox"

const START = ["billing", "bug", "design", "docs", "feedback", "mobile", "onboarding", "refund", "urgent"]

export default function ComboboxTags() {
  const anchor = useComboboxAnchor()
  const [tags, setTags] = React.useState(START)
  const [value, setValue] = React.useState(["billing", "refund", "urgent", "mobile", "feedback", "bug"])
  const [query, setQuery] = React.useState("")

  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <span className="text-ui font-medium">Tags on this chat</span>
      <Combobox
        multiple
        autoHighlight
        items={withNewItem(tags, query)}
        value={value}
        onValueChange={(next: string[]) => {
          setValue(next)
          // A tag that was just made joins the list, so it can be found again.
          setTags((all) => [...all, ...next.filter((tag) => !all.includes(tag))])
        }}
        inputValue={query}
        onInputValueChange={setQuery}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxChipList values={value}>{(tag) => <ComboboxChip key={tag}>{tag}</ComboboxChip>}</ComboboxChipList>
          <ComboboxChipsInput placeholder={value.length ? "" : "Add tags"} aria-label="Tags" />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxList>
            {(tag: string) =>
              tags.includes(tag) ? (
                <ComboboxItem key={tag} value={tag}>
                  {tag}
                </ComboboxItem>
              ) : (
                <ComboboxCreateItem key="create" value={tag} />
              )
            }
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
