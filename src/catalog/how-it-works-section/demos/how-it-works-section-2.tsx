import { HowItWorksSection } from "@/components/sections/how-it-works-section"

export default function HowItWorksSectionScroll() {
  return (
    <div tabIndex={0} role="region" aria-label="Scrolling page" className="focus-ring h-[760px] w-full overflow-y-auto rounded-xl bg-background shadow-ring">
      <HowItWorksSection variant="scroll" />
    </div>
  )
}
