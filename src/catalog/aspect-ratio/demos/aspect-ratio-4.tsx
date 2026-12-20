import { FileTextIcon, ImageIcon, MusicIcon, VideoIcon } from "lucide-react"
import { AspectRatio } from "@/components/ui/aspect-ratio"

const files = [
  { name: "brief.pdf", icon: FileTextIcon },
  { name: "moodboard.png", icon: ImageIcon },
  { name: "voiceover.mp3", icon: MusicIcon },
  { name: "demo.mov", icon: VideoIcon },
]

export default function AspectRatioGrid() {
  return (
    <div className="grid w-full max-w-xs grid-cols-4 gap-1.5">
      {files.map((file) => (
        <AspectRatio key={file.name} ratio={1} className="flex items-center justify-center rounded-sm bg-wash text-ink-3" aria-label={file.name} role="img">
          <file.icon className="size-4" />
        </AspectRatio>
      ))}
    </div>
  )
}
