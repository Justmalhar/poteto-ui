"use client"

import { Message } from "@/components/ai/message"
import { NewsBrief, type NewsBriefData } from "@/components/generative/news-brief"

const story: NewsBriefData = {
  title: "Harbor bridge closure",
  source: "Single story, 3 outlets, as of 14:20 UTC",
  lede: "The east span closed overnight after inspectors found cracking in two expansion joints. Officials expect a partial reopening within ten days, with ferries adding sailings meanwhile.",
  headlines: [
    {
      outlet: "Bayline Daily",
      time: "40m ago",
      title: "Engineers say repairs will take at least ten days",
      summary: "One lane each way could reopen once temporary plates are fitted.",
      sources: [{ url: "https://baylinedaily.example/bridge-repairs", title: "Inside the bridge inspection" }],
    },
    {
      outlet: "The Meridian Post",
      time: "2h ago",
      title: "Ferries add 14 sailings a day during the closure",
      summary: "Fares stay the same and the first boat now leaves at 5:30.",
      sources: [
        { url: "https://meridianpost.example/ferry-sailings", title: "Ferry schedule expands" },
        { url: "https://transitboard.example/notice-118", title: "Transit board service notice 118" },
      ],
    },
    {
      outlet: "Northgate Tribune",
      time: "4h ago",
      title: "Commuters report hour long waits on the west approach",
      summary: "Traffic should ease after signal timing changes this afternoon.",
      sources: [{ url: "https://northgatetribune.example/approach-traffic", title: "Gridlock on the west approach" }],
    },
  ],
  changes: [
    { kind: "new", text: "Repair estimate of ten days, first official timeline" },
    { kind: "updated", text: "Ferry sailings raised from 8 to 14 extra a day" },
  ],
  followUps: ["Best way to cross tomorrow morning?", "Show the ferry schedule", "Alert me when it reopens"],
}

export default function NewsBriefDeepDive() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">What is going on with the harbor bridge?</Message>
      <p className="text-prose font-normal text-foreground">It closed overnight for emergency repairs. Here is what we know so far and how each outlet is covering it.</p>
      <NewsBrief data={story} listLabel="Coverage" />
    </div>
  )
}
