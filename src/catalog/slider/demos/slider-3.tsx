import { Slider } from "@/components/ui/slider"

export default function SliderDisabled() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3 rounded-lg bg-card p-5">
      <div className="flex justify-between text-ui">
        <span className="text-foreground">Context reserved for tools</span>
        <span className="text-muted-foreground tabular-nums">75%</span>
      </div>
      <Slider defaultValue={[75]} disabled aria-label="Context reserved for tools" />
    </div>
  )
}
