import { AspectRatio } from "@/components/ui/aspect-ratio"

const ratios = [
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "9:16", value: 9 / 16 },
]

export default function AspectRatioRatios() {
  return (
    <div className="flex w-full max-w-sm items-start gap-3">
      {ratios.map((ratio) => (
        <div key={ratio.label} className="flex-1">
          <AspectRatio ratio={ratio.value} className="flex items-center justify-center rounded-sm bg-wash text-caption text-muted-foreground tabular-nums">
            {ratio.label}
          </AspectRatio>
        </div>
      ))}
    </div>
  )
}
