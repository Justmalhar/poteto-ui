import { Slider } from "@/components/ui/slider"

export default function SliderDefault() {
  return (
    <div className="w-full max-w-xs rounded-lg bg-card p-5">
      <Slider defaultValue={[40]} aria-label="Volume" />
    </div>
  )
}
