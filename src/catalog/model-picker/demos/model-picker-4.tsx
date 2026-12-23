"use client"

import { ModelPicker, type ModelOption } from "@/components/ai/model-picker"

const MODELS: ModelOption[] = [
  { id: "alder-core", name: "Alder Core", description: "Good at most things" },
  { id: "alder-swift", name: "Alder Swift", description: "Short answers, right away" },
  { id: "alder-deep", name: "Alder Deep", description: "Hard problems, long thinking" },
  { id: "brook-code", name: "Brook Code", description: "Writing and fixing code" },
  { id: "brook-review", name: "Brook Review", description: "Reads code changes" },
  { id: "cedar-draw", name: "Cedar Draw", description: "Pictures from a description" },
  { id: "cedar-see", name: "Cedar See", description: "Photos, scans and charts" },
  { id: "dune-translate", name: "Dune Translate", description: "62 languages" },
  { id: "dune-voice", name: "Dune Voice", description: "Speech to text" },
  { id: "elm-local", name: "Elm Local", description: "Runs on this computer" },
]

export default function ModelPickerSearch() {
  return (
    <div className="rounded-xl bg-card p-6">
      <ModelPicker models={MODELS} defaultValue="alder-core" search side="bottom" />
    </div>
  )
}
