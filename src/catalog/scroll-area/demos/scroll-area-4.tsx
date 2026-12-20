"use client"

import { ScrollArea } from "@/components/ui/scroll-area"

const turns = [
  { role: "user", text: "Which plan is cheaper for a team of 12?" },
  { role: "assistant", text: "Vendor A's Team plan is $18 per seat monthly, so $216. Vendor B charges a flat $199 up to 15 seats, which makes it $17 cheaper for you." },
  { role: "user", text: "And if we pay annually?" },
  { role: "assistant", text: "Vendor A drops to $15 per seat, $2,160 a year. Vendor B's annual price is $1,990, still the cheaper option by $170." },
  { role: "user", text: "Does either include SSO?" },
  { role: "assistant", text: "Only Vendor A includes SSO on Team. Vendor B gates it behind Business at $349 a month." },
]

export default function ScrollAreaThread() {
  return (
    <ScrollArea className="h-80 w-full max-w-md rounded-xl bg-card shadow-ring">
      <div className="flex flex-col gap-6 p-5">
        {turns.map((turn, i) =>
          turn.role === "user" ? (
            <p key={i} className="max-w-[85%] self-end rounded-lg bg-wash px-4 py-2.5 text-prose">{turn.text}</p>
          ) : (
            <p key={i} className="text-prose">{turn.text}</p>
          )
        )}
      </div>
    </ScrollArea>
  )
}
