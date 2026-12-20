import { Slider } from "@/components/ui/slider"

export default function SliderRangeVertical() {
  return (
    <div className="flex w-full max-w-sm items-center gap-6 rounded-lg bg-card p-5">
      <Slider defaultValue={[20, 70]} aria-label="Date range" className="flex-1" />
      <div className="h-40">
        <Slider defaultValue={[60]} orientation="vertical" aria-label="Playback volume" />
      </div>
    </div>
  )
}
