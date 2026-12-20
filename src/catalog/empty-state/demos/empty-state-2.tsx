"use client"

import { Composer } from "@/components/ai/composer"
import { EmptyState } from "@/components/ai/empty-state"
import { ModelPicker } from "@/components/ai/model-picker"

const MODELS = [
  { id: "opus", name: "Opus 5.5", description: "Deepest reasoning" },
  { id: "sonnet", name: "Sonnet 5.5", description: "Fast and capable" },
  { id: "haiku", name: "Haiku 5.5", description: "Quickest replies" },
]

export default function EmptyStateWithModel() {
  return (
    <div className="w-full max-w-[640px] rounded-xl bg-background py-10">
      <EmptyState
        greeting="Hi Ada, ready to build?"
        description="Paste a repo link or describe the feature."
        suggestions={["Add dark mode", "Write tests for checkout", "Fix the flaky login test"]}
        composer={
          <Composer
            placeholder="Describe what to build"
            onFiles={() => {}}
            model={<ModelPicker models={MODELS} defaultValue="opus" defaultEffort="high" />}
          />
        }
      />
    </div>
  )
}
