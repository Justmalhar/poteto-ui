"use client"

import { Message } from "@/components/ai/message"
import { FlightOptionsCard, type FlightOption } from "@/components/generative/flight-card"

const options: FlightOption[] = [
  {
    id: "a",
    airline: "Pacific Crest Air",
    airlineCode: "PC",
    tag: "Best",
    legs: [{ from: "SEA", to: "AUS", depart: "8:15 AM", arrive: "2:20 PM", duration: "4h 05m", stops: [] }],
    fares: [{ id: "main", label: "Main", price: 264 }],
  },
  {
    id: "b",
    airline: "Bluebird Regional",
    airlineCode: "BB",
    legs: [
      {
        from: "SEA",
        to: "AUS",
        depart: "6:00 AM",
        arrive: "1:55 PM",
        duration: "5h 55m",
        stops: [{ airport: "DEN", layover: "1h 20m" }],
      },
    ],
    fares: [{ id: "basic", label: "Basic", price: 198 }],
  },
  {
    id: "c",
    airline: "Northline",
    airlineCode: "NL",
    legs: [{ from: "SEA", to: "AUS", depart: "11:40 PM", arrive: "5:35 AM", dayOffset: 1, duration: "3h 55m", stops: [] }],
    fares: [{ id: "main", label: "Main", price: 231 }],
  },
]

export default function FlightCardOptions() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Cheapest way to get from Seattle to Austin on the 14th?</Message>
      <p className="text-prose font-normal text-foreground">Three options. The connection through Denver is cheapest, but the 8:15 nonstop saves almost two hours for $66 more.</p>
      <FlightOptionsCard data={options} />
    </div>
  )
}
