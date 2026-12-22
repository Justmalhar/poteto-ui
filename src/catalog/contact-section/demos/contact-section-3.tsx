"use client"

import * as React from "react"
import { ContactSection, CONTACT_NEEDS } from "@/components/sections/contact-section"

export default function ContactSectionFailing() {
  const tries = React.useRef(0)
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <ContactSection
        eyebrow={null}
        title="Report a problem."
        description="The first send fails here, so you can see that nothing is lost."
        needs={CONTACT_NEEDS.filter((need) => need.id === "security")}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 900))
          if (tries.current++ === 0) throw new Error("The connection dropped.")
        }}
      />
    </div>
  )
}
