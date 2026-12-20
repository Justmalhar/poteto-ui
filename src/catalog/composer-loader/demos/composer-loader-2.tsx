"use client"

import { Composer } from "@/components/ai/composer"
import { ComposerLoader } from "@/components/ai/composer-loader"

export default function ComposerLoaderSpectrum() {
  return (
    <div className="w-full max-w-[560px]">
      <ComposerLoader tone="spectrum">
        <Composer placeholder="Drafting your release notes" status="streaming" />
      </ComposerLoader>
    </div>
  )
}
