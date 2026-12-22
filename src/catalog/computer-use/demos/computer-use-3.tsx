import { ComputerUse } from "@/components/ai/computer-use"
import { HALDEN_FRAMES, HALDEN_HELD, HALDEN_PRIVATE, HALDEN_SCREEN } from "@/catalog/computer-use/halden-rail"

export default function ComputerUseReplay() {
  return (
    <div className="w-full max-w-[600px]">
      <ComputerUse
        title="Book a morning train to Lisbon"
        agent="Nova"
        status="done"
        frames={[...HALDEN_FRAMES, HALDEN_PRIVATE, HALDEN_HELD]}
        screen={HALDEN_SCREEN}
        reason="Seat 7A is held until 18:00. Drag the bar to see each step. The blue one was yours."
      />
    </div>
  )
}
