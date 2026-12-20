import { ModelRouter } from "@/components/ai/model-router"

export default function ModelRouterManual() {
  return (
    <div className="w-full max-w-[320px]">
      <ModelRouter
        models={[
          { id: "a", name: "Primary", price: 10, quality: 92 },
          { id: "b", name: "Fallback", price: 2, quality: 80 },
        ]}
        defaultSplit={{ a: 60, b: 40 }}
      />
    </div>
  )
}
