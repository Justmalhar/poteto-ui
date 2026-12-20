import { ModelRouter } from "@/components/ai/model-router"

const MODELS = [
  { id: "large", name: "Large", price: 15, quality: 94 },
  { id: "medium", name: "Medium", price: 3, quality: 86 },
  { id: "small", name: "Small", price: 0.8, quality: 71 },
]

const PRESETS = [
  { id: "cost", label: "Cost", split: { large: 5, medium: 25, small: 70 } },
  { id: "balanced", label: "Balanced", split: { large: 20, medium: 55, small: 25 } },
  { id: "quality", label: "Quality", split: { large: 70, medium: 25, small: 5 } },
]

export default function ModelRouterPresets() {
  return (
    <div className="w-full max-w-[560px]">
      <ModelRouter models={MODELS} presets={PRESETS} defaultSplit={PRESETS[1].split} />
    </div>
  )
}
