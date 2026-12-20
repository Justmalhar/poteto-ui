import { InlineDiff } from "@/components/ai/inline-diff"

const ORIGINAL = "The meeting is moved to Thursday at 3pm in room B."
const REVISED = "The meeting moved to Friday at 10am in the main hall."

export default function InlineDiffNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <InlineDiff title="Fix the details" original={ORIGINAL} revised={REVISED} />
    </div>
  )
}
