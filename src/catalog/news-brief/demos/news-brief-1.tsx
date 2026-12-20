"use client"

import { BellIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { NewsBrief, type NewsBriefData } from "@/components/generative/news-brief"

const brief: NewsBriefData = {
  title: "AI policy this morning",
  source: "4 stories from 5 outlets, as of 08:00 UTC",
  headlines: [
    {
      outlet: "The Meridian Post",
      time: "1h ago",
      tag: "Developing",
      title: "Lawmakers agree on a draft for frontier model audits",
      summary: "Labs above a compute threshold would file a yearly safety report and allow outside red teams.",
      sources: [
        { url: "https://meridianpost.example/audits-draft", title: "Draft audit rules reach committee" },
        { url: "https://civicwire.example/frontier-audits", title: "What the audit draft requires" },
      ],
    },
    {
      outlet: "Northgate Tribune",
      time: "3h ago",
      title: "Two more states sign the shared AI procurement standard",
      summary: "Agencies in both states must now ask vendors for model cards and an incident contact.",
      sources: [{ url: "https://northgatetribune.example/procurement", title: "States adopt AI buying rules" }],
    },
    {
      outlet: "Civic Wire",
      time: "5h ago",
      title: "Copyright office opens comments on training data licences",
      summary: "The notice asks whether collective licensing could work for text and images.",
      sources: [{ url: "https://civicwire.example/copyright-comments", title: "Comment period opens on AI training" }],
    },
    {
      outlet: "Harbor Ledger",
      time: "7h ago",
      title: "Chip export rule delayed to March",
      summary: "Officials cited industry feedback on the new licence tiers.",
      sources: [{ url: "https://harborledger.example/export-delay", title: "Export rule pushed back" }],
    },
  ],
  changes: [
    { kind: "new", text: "Audit draft published; it was only rumoured yesterday" },
    { kind: "updated", text: "Export rule date moved from January 15 to March 1" },
    { kind: "resolved", text: "Procurement standard vote passed in both states" },
  ],
  followUps: ["Summarise the audit draft", "Which labs are above the threshold?", "Track the export rule"],
}

export default function NewsBriefTopic() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Brief me on AI policy news this morning</Message>
      <p className="text-prose font-normal text-foreground">Four stories worth your time. The audit draft is the big one and is still developing.</p>
      <NewsBrief
        data={brief}
        actions={
          <AnswerCardAction>
            <BellIcon data-icon="inline-start" aria-hidden />
            Daily at 8:00
          </AnswerCardAction>
        }
      />
    </div>
  )
}
