"use client"

import { Message } from "@/components/ai/message"
import { FlightCard, type FlightOption } from "@/components/generative/flight-card"

const trip: FlightOption = {
  id: "bos-lis-rt",
  airline: "Northline",
  airlineCode: "NL",
  currency: "USD",
  legs: [
    {
      label: "Outbound, Fri Jan 9",
      from: "BOS",
      to: "LIS",
      depart: "9:50 PM",
      arrive: "9:15 AM",
      dayOffset: 1,
      duration: "6h 25m",
      stops: [],
      flightNumber: "NL 218",
    },
    {
      label: "Return, Sun Jan 18",
      from: "LIS",
      to: "BOS",
      depart: "11:20 AM",
      arrive: "6:05 PM",
      duration: "11h 45m",
      stops: [{ airport: "YUL", layover: "2h 10m" }],
      flightNumber: "NL 219, NL 604",
    },
  ],
  fares: [
    { id: "light", label: "Light", price: 642 },
    { id: "classic", label: "Classic", price: 781, note: "One checked bag each way" },
    { id: "premium", label: "Premium", price: 1460, note: "Lie-flat seat on the overnight leg" },
  ],
}

export default function FlightCardRoundTrip() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Round trip Boston to Lisbon, Jan 9 to 18</Message>
      <p className="text-prose font-normal text-foreground">The overnight out is nonstop; the return connects once in Montreal with a comfortable layover.</p>
      <FlightCard data={trip} defaultFare="classic" />
    </div>
  )
}
