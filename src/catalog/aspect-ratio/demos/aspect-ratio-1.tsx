import { PlayIcon } from "lucide-react"
import { AspectRatio } from "@/components/ui/aspect-ratio"

export default function AspectRatioDefault() {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-wash text-ink-3">
        <PlayIcon className="size-5" />
      </AspectRatio>
    </div>
  )
}
