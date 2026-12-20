"use client"

import { Onboarding } from "@/components/templates/onboarding"

export default function OnboardingPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <Onboarding defaultInterests={["cooking", "travel"]} />
      </div>
    </div>
  )
}
