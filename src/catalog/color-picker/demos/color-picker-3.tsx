"use client"

import { ColorPicker } from "@/components/ui/color-picker"

const CASES = [
  { value: "#ffbe1a", on: { value: "#ffffff", label: "white" }, title: "Too light" },
  { value: "#2f3a8f", on: { value: "#17181a", label: "night" }, title: "Too dark" },
  { value: "#b8431c", on: { value: "#fff6ea", label: "cream" }, title: "Passes" },
]

export default function ColorPickerContrast() {
  return (
    <div className="@container w-full max-w-[760px]">
      <div className="grid gap-6 @xl:grid-cols-3 @xl:gap-5">
        {CASES.map(({ value, on, title }) => (
          <section key={title} className="flex min-w-0 flex-col gap-2">
            <h3 className="text-label font-medium">{title}</h3>
            <ColorPicker defaultValue={value} contrastWith={on} className="max-w-none" />
          </section>
        ))}
      </div>
    </div>
  )
}
