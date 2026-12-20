import { InlineDiff } from "@/components/ai/inline-diff"

const ORIGINAL =
  "Hi Sam, we cannot refund the order because the return window closed. Please read the policy before contacting support again."
const REVISED =
  "Hi Sam, thanks for reaching out. The return window for this order has closed, but I have added a store credit to your account. Let me know if anything else would help."

export default function InlineDiffTone() {
  return (
    <div className="w-full max-w-[560px]">
      <InlineDiff title="Make it friendlier" original={ORIGINAL} revised={REVISED} />
    </div>
  )
}
