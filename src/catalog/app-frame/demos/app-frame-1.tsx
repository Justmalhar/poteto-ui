"use client"

import { PackageIcon } from "lucide-react"
import { AppFrame } from "@/components/generative/app-frame"
import { SLOTS } from "@/catalog/app-frame/apps"

export default function AppFramePickup() {
  return (
    <AppFrame
      className="max-w-[520px]"
      title="Choose a pickup slot"
      server={{ name: "Parcelway", icon: <PackageIcon /> }}
      html={SLOTS}
      height={218}
      onToolCall={async (call) => {
        // Your app forwards the call to the MCP server here.
        await new Promise((resolve) => setTimeout(resolve, 900))
        return { content: [{ type: "text", text: `Reserved, ${call.arguments.window}. Order ${call.arguments.order}.` }] }
      }}
    />
  )
}
