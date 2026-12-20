"use client"

import { PlaceCard, type PlaceData } from "@/components/generative/place-card"

const tartine: PlaceData = {
  name: "Tartine Manufactory",
  category: "Bakery and cafe",
  distance: "0.6 mi away",
  rating: 4.5,
  reviewCount: 3184,
  priceLevel: 2,
  address: "595 Alabama St, San Francisco, CA 94110",
  phone: "+1 415 757 0007",
  website: "https://tartinebakery.com",
  openNow: true,
  hours: [
    { day: "Sunday", hours: "8:00 AM to 5:00 PM" },
    { day: "Monday", hours: "8:00 AM to 5:00 PM" },
    { day: "Tuesday", hours: "8:00 AM to 5:00 PM" },
    { day: "Wednesday", hours: "8:00 AM to 5:00 PM" },
    { day: "Thursday", hours: "8:00 AM to 9:00 PM" },
    { day: "Friday", hours: "8:00 AM to 9:00 PM" },
    { day: "Saturday", hours: "8:00 AM to 9:00 PM" },
  ],
  reviews: [
    {
      author: "Priya N.",
      rating: 5,
      when: "2 weeks ago",
      text: "The morning bun alone is worth the line. Big airy room, lots of seating, and the coffee holds up.",
    },
    {
      author: "Marcus L.",
      rating: 4,
      when: "1 month ago",
      text: "Great bread and sandwiches. Gets loud at lunch, so come before 11 if you want to work.",
    },
  ],
}

export default function PlaceCardReady() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">
        The closest spot with seating and good pastries is Tartine Manufactory, about a 12 minute walk.
      </p>
      <PlaceCard data={tartine} />
    </div>
  )
}
