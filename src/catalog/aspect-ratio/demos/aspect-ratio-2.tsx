import { AspectRatio } from "@/components/ui/aspect-ratio"

const ratios = [
  { label: "Avatar", ratio: "1:1", value: 1 },
  { label: "Photo", ratio: "4:3", value: 4 / 3 },
  { label: "Story", ratio: "9:16", value: 9 / 16 },
]

export default function AspectRatioRatios() {
  return (
    <div className="flex w-full max-w-sm items-start gap-3">
      {ratios.map((r) => (
        <div key={r.label} className="flex flex-1 flex-col gap-1.5">
          <AspectRatio ratio={r.value} className="flex items-center justify-center rounded-sm bg-wash text-caption text-muted-foreground tabular-nums">
            {r.ratio}
          </AspectRatio>
          <span className="text-caption text-muted-foreground">{r.label}</span>
        </div>
      ))}
    </div>
  )
}
