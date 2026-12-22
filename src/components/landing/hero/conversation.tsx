"use client"

import { useState, type ReactNode } from "react"
import { CloudSunIcon, HotelIcon, PlaneIcon } from "lucide-react"
import { Composer } from "@/components/ai/composer"
import { ProviderIcon } from "@/components/ai/icons"
import { Message } from "@/components/ai/message"
import { ModelPicker } from "@/components/ai/model-picker"
import { Reasoning } from "@/components/ai/reasoning"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"
import { Suggestions } from "@/components/ai/suggestions"
import { FlightCard, type FlightOption } from "@/components/generative/flight-card"

const FLIGHT: FlightOption = {
  id: "sfo-jfk-1",
  airline: "Pacific Crest Air",
  airlineCode: "PC",
  currency: "USD",
  legs: [{ from: "SFO", to: "JFK", depart: "7:05 AM", arrive: "3:40 PM", duration: "5h 35m", stops: [], flightNumber: "PC 412" }],
  fares: [
    { id: "basic", label: "Basic", price: 189, note: "Carry-on only, seat assigned at check-in" },
    { id: "main", label: "Main", price: 238, note: "Carry-on and seat choice, free changes" },
    { id: "plus", label: "Plus", price: 412, note: "Extra legroom, two checked bags, priority boarding" },
  ],
}
const THOUGHT = "They want a morning departure on Friday. The 7:05 is the only nonstop before nine, and Main allows changes."
const REPLY = "The 7:05 nonstop gets you in by mid afternoon. Main is the best value if your plans might change."
const FOLLOW_UPS = [
  { label: "Weather on Friday", icon: <CloudSunIcon /> },
  { label: "Hotels near the office", icon: <HotelIcon /> },
  { label: "Return on Sunday", icon: <PlaneIcon /> },
]
const MODELS = [
  { id: "opus", name: "Claude Opus 5.5", icon: <ProviderIcon provider="claude" /> },
  { id: "gpt", name: "GPT", icon: <ProviderIcon provider="openai" /> },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" /> },
]

// Milliseconds before each step: thinking starts, thinking ends, the card resolves, follow-ups show.
export const SCRIPT = [500, 2200, 2100, 700] as const

export type Part = { slug: string; name: string; node: ReactNode }

function Reply({ show }: { show: boolean }) {
  const { text, streaming } = useSimulatedStream(show ? REPLY : "", { interval: 60, startDelay: 100 })
  return <StreamingText text={text} streaming={show && streaming} className="min-h-12" />
}

function PromptBox() {
  const [model, setModel] = useState(MODELS[0].id)
  return <Composer stacked placeholder="Ask a follow-up" model={<ModelPicker models={MODELS} value={model} onValueChange={setModel} />} />
}

// One exchange, split into the components that draw it. The hero shows them as a chat, then takes them apart.
export function conversation(step: number): Part[] {
  return [
    { slug: "message", name: "Message", node: <Message role="user" animate={false}>Find me a morning flight from SF to New York on Friday</Message> },
    { slug: "reasoning", name: "Reasoning", node: step > 0 && <Reasoning streaming={step === 1} duration={2}>{THOUGHT}</Reasoning> },
    { slug: "streaming-text", name: "Streaming Text", node: <Reply show={step > 1} /> },
    { slug: "flight-card", name: "Flight Card", node: step > 1 && <FlightCard data={step > 2 ? FLIGHT : undefined} defaultFare="main" /> },
    { slug: "suggestions", name: "Suggestions", node: step > 3 && <Suggestions items={FOLLOW_UPS} /> },
    { slug: "composer", name: "Composer", node: <PromptBox /> },
  ]
}
