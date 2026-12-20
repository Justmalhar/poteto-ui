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
    <div className="grid w-full max-w-xs grid-cols-4 gap-2">
      {files.map((file) => (
        <div key={file.name} className="flex min-w-0 flex-col gap-1.5">
          <AspectRatio ratio={1} className="flex items-center justify-center rounded-sm bg-wash text-ink-3">
            <file.icon className="size-5" aria-hidden />
          </AspectRatio>
          <span className="truncate text-caption text-muted-foreground">{file.name}</span>
        </div>
      ))}
    </div>
  )
}
