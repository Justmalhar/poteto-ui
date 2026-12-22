import { ExpandableText } from "@/components/ui/expandable-text"

const MEMORIES = [
  "Prefers metric units.",
  "Works with Ines and Tomas on the Lisbon launch, which moved from 4 May to 18 May after the venue changed.",
  "Writes release notes every second Thursday. They start with fixes, then new features, then anything that was removed. Each entry is one sentence and names the person who asked for it. Screenshots go at the end, never between entries, because the email client the team uses breaks the layout.",
]

export default function ExpandableTextMemories() {
  return (
    <ul className="flex w-full max-w-[360px] flex-col divide-y divide-border rounded-lg bg-card px-4 shadow-ring">
      {MEMORIES.map((memory) => (
        <li key={memory} className="py-3 text-ui">
          <ExpandableText lines={2}>{memory}</ExpandableText>
        </li>
      ))}
    </ul>
  )
}
