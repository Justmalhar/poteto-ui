"use client"

import { MapIcon } from "lucide-react"
import { AppFrame } from "@/components/generative/app-frame"
import { TRAIL } from "@/catalog/app-frame/apps"

export default function AppFramePermissions() {
  return <AppFrame className="max-w-[520px]" title="Heron Lake loop" server={{ name: "Trailbook", icon: <MapIcon /> }} html={TRAIL} height={236} permissions={["clipboardWrite"]} />
}
