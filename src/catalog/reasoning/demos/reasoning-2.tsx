import { Reasoning } from "@/components/ai/reasoning"

export default function ReasoningCollapsed() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <Reasoning duration={12}>
        {"Three candidate causes for the flaky test: a shared temp directory, a clock-dependent assertion, or test ordering.\n\nThe failure only appears in CI where tests run in parallel, which points to the shared temp directory. The assertion on line 48 also reads a fixed path, so two workers write to the same file."}
      </Reasoning>
      <p className="text-prose font-normal text-foreground">
        The test writes to a fixed temp path, so parallel CI workers overwrite each other. Give each test its own directory with mkdtemp.
      </p>
    </div>
  )
}
