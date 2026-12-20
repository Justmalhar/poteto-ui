"use client"

import { Composer } from "@/components/ai/composer"

const DRAFT = `Rewrite this onboarding email so it sounds warmer:

Hi there,
Your workspace is ready. Click the link below to verify your address.
If you did not sign up, ignore this message.
Thanks,
The team`

export default function ComposerMultiline() {
  return (
    <div className="w-full max-w-[560px]">
      <Composer defaultValue={DRAFT} onFiles={() => {}} />
    </div>
  )
}
