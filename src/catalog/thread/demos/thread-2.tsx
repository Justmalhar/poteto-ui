"use client"

import { Thread, ThreadItem } from "@/components/ai/thread"

const TURNS = [
  ["Plan a three day trip to Kyoto in late November.", "Late November is peak autumn color, so book early. Day one: Higashiyama on foot, from Kiyomizu-dera down through Sannenzaka to Gion at dusk."],
  ["What about day two?", "Arashiyama. Go to the bamboo grove before 8am, then Tenryu-ji and a boat on the Hozu river if the weather holds."],
  ["And the last day?", "Fushimi Inari in the morning, climbing past the main gates to the quieter upper shrines, then Nishiki Market for lunch."],
  ["Where should we stay?", "Around Shijo or Karasuma. Both sit on the subway and the Hankyu line, so every day trip starts within ten minutes of the hotel."],
  ["Is a rail pass worth it?", "Not for Kyoto alone. Buy an ICOCA card and top it up; city buses and the subway both take it."],
  ["Any restaurants you would book ahead?", "A kaiseki dinner in Gion needs a booking two to three weeks out in autumn. Ramen and izakaya you can walk into."],
]

export default function ThreadHistory() {
  return (
    <div className="h-[420px] w-full max-w-[560px] overflow-hidden rounded-xl bg-card shadow-ring">
      <Thread>
        {TURNS.flatMap(([question, answer], i) => [
          <ThreadItem key={`u${i}`} messageId={`u${i}`}>
            <div className="ml-auto max-w-[80%] rounded-lg bg-wash px-4 py-2.5 text-prose">{question}</div>
          </ThreadItem>,
          <ThreadItem key={`a${i}`} messageId={`a${i}`}>
            <p className="text-prose text-foreground">{answer}</p>
          </ThreadItem>,
        ])}
      </Thread>
    </div>
  )
}
