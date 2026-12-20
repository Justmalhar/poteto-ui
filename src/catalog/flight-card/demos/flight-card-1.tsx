"use client"

import { Message } from "@/components/ai/message"
import { FlightCard, type FlightOption } from "@/components/generative/flight-card"

const flight: FlightOption = {
  id: "sfo-jfk-1",
  airline: "Pacific Crest Air",
  airlineCode: "PC",
  currency: "USD",
  legs: [
    {
      from: "SFO",
      to: "JFK",
      depart: "7:05 AM",
      arrive: "3:40 PM",
      duration: "5h 35m",
      stops: [],
      flightNumber: "PC 412",
    },
  ],
  fares: [
    { id: "basic", label: "Basic", price: 189, note: "Carry-on only, seat assigned at check-in" },
    { id: "main", label: "Main", price: 238, note: "Carry-on and seat choice, free changes" },
    { id: "plus", label: "Plus", price: 412, note: "Extra legroom, two checked bags, priority boarding" },
  ],
}

export default function FlightCardOneWay() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Find me a morning flight from SF to New York on Friday</Message>
      <p className="text-prose font-normal text-foreground">The 7:05 nonstop gets you into JFK mid afternoon. Main is the best value if you might change plans.</p>
      <FlightCard data={flight} defaultFare="main" />
    </div>
  )
}
