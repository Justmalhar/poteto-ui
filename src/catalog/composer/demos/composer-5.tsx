"use client"

import { Composer } from "@/components/ai/composer"

export default function ComposerDisabled() {
  return (
    <div className="w-full max-w-[560px]">
      <Composer disabled placeholder="Reconnecting to the model" onFiles={() => {}} onMic={() => {}} />
    </div>
  )
}
