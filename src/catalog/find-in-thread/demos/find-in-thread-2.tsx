"use client"

import * as React from "react"
import { TerminalIcon } from "lucide-react"
import { FindInThread } from "@/components/ai/find-in-thread"
import { Message } from "@/components/ai/message"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { ToolCall } from "@/components/ai/tool-call"

type Entry = { id: string; role: "user" | "assistant"; text: string; tool?: { name: string; description: string; result: string } }

const ENTRIES: Entry[] = [
  { id: "a1", role: "user", text: "Checkout is slow since the 14:00 release. Can you look?" },
  { id: "a2", role: "assistant", text: "Looking now. The median is fine, but one request in fifty ends in a timeout after 30 seconds." },
  { id: "a3", role: "user", text: "Only in Europe?" },
  { id: "a4", role: "assistant", text: "Yes. Every slow request goes through the Frankfurt gateway. Virginia and Singapore are normal." },
  { id: "a5", role: "user", text: "What changed there?" },
  { id: "a6", role: "assistant", text: "The release raised the pool from 20 to 60 connections, and the Frankfurt database allows 50 in total." },
  { id: "a7", role: "user", text: "Check the gateway log to be sure." },
  {
    id: "a8",
    role: "assistant",
    text: "The log agrees. Requests queue for a connection and give up.",
    tool: {
      name: "read_logs",
      description: "gateway-fra, last 15 minutes",
      result: "14:06:11 pool exhausted, 50 of 50 in use\n14:06:41 timeout waiting for a connection, order 88213\n14:07:02 timeout waiting for a connection, order 88219\n14:07:09 pool exhausted, 50 of 50 in use",
    },
  },
  { id: "a9", role: "user", text: "Set the pool back to 20." },
  { id: "a10", role: "assistant", text: "Done at 14:31. The queue emptied within two minutes and the slow requests stopped." },
  { id: "a11", role: "user", text: "Thanks. Add a check so this cannot happen again." },
  { id: "a12", role: "assistant", text: "The deploy now compares the pool size with the database limit and stops when it is too high. It also warns when a timeout happens twice in a minute." },
]

const MESSAGES = ENTRIES.map(({ id, text, tool }) => ({ id, text: tool ? `${text}\n${tool.result}` : text }))

export default function FindFoldedAndUnloaded() {
  const frame = React.useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = React.useState(6)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div ref={frame} className="relative h-[460px] w-full max-w-[560px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread>
        {ENTRIES.slice(-loaded).map(({ id, role, text, tool }) => (
          <ThreadItem key={id} messageId={id}>
            {tool && <ToolCall name={tool.name} description={tool.description} result={tool.result} duration={1.2} icon={<TerminalIcon />} />}
            <Message role={role} animate={false}>{text}</Message>
          </ThreadItem>
        ))}
      </Thread>
      <FindInThread
        container={frame}
        messages={MESSAGES}
        defaultOpen
        defaultQuery="timeout"
        onRequest={() => {
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setLoaded(ENTRIES.length), 700)
        }}
      />
    </div>
  )
}
