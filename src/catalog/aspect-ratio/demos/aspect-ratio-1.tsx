import { PlayIcon } from "lucide-react"
import { AspectRatio } from "@/components/ui/aspect-ratio"

export default function AspectRatioDefault() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <AspectRatio
        ratio={16 / 9}
        className="overflow-hidden rounded-lg"
        style={{ background: "linear-gradient(150deg, color-mix(in srgb, var(--chart-1) 55%, var(--card)), var(--chart-2))" }}
      >
        <button
          type="button"
          aria-label="Play video"
          className="press glass absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full text-foreground shadow-ring outline-none focus-visible:shadow-focus"
        >
          <PlayIcon className="size-5 translate-x-px fill-current" />
        </button>
        <span className="glass absolute right-3 bottom-3 rounded-full px-2 py-0.5 text-meta font-medium tabular-nums shadow-ring">
          2:14
        </span>
      </AspectRatio>
      <div className="flex flex-col">
        <span className="text-label font-medium">Getting started with agents</span>
        <span className="text-caption text-muted-foreground">Walkthrough video</span>
      </div>
    </div>
  )
}
