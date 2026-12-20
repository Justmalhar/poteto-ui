import { InlineCitation } from "@/components/ai/inline-citation"

const SOURCES = [
  {
    url: "https://www.who.int/news-room/fact-sheets/detail/caffeine",
    title: "Caffeine intake and health: what the evidence says",
    description: "Up to 400 mg a day is not associated with harm in most healthy adults; pregnant people should stay under 200 mg.",
  },
  {
    url: "https://www.efsa.europa.eu/en/topics/topic/caffeine",
    title: "EFSA scientific opinion on the safety of caffeine",
    description: "Single doses of up to 200 mg do not raise safety concerns for the general adult population.",
  },
  {
    url: "https://sleepfoundation.org/nutrition/caffeine-and-sleep",
    title: "Caffeine and sleep",
  },
]

export default function InlineCitationList() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5 text-prose font-normal text-foreground">
      <p>Here is what the guidance agrees on:</p>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>
          Most adults can take up to 400 mg a day, about four cups of brewed coffee
          <InlineCitation index={1} source={SOURCES[0]} />
          <InlineCitation index={2} source={SOURCES[1]} />.
        </li>
        <li>
          A single 200 mg dose is considered safe
          <InlineCitation index={2} source={SOURCES[1]} />.
        </li>
        <li>
          Stop six hours before bed to protect deep sleep
          <InlineCitation index={3} source={SOURCES[2]} />.
        </li>
      </ul>
    </div>
  )
}
