"use client"

import { BackpackIcon } from "lucide-react"
import { AppFrame } from "@/components/generative/app-frame"
import { PACKING_LIST } from "@/catalog/app-frame/apps"

export default function AppFrameTall() {
  return <AppFrame className="max-w-[320px]" title="Packing list" server={{ name: "Trailbook", icon: <BackpackIcon /> }} html={PACKING_LIST} height={300} maxHeight={300} />
}
