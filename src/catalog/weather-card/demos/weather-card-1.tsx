"use client"

import { MapIcon, UmbrellaIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { WeatherCard, type WeatherData } from "@/components/generative/weather-card"

const lisbon: WeatherData = {
  location: "Lisbon, Portugal",
  source: "Open-Meteo, 2:00 PM local",
  unit: "C",
  temperature: 17,
  condition: "partly-cloudy",
  high: 18,
  low: 11,
  feelsLike: 16,
  hourly: [
    { time: "2 PM", temperature: 17 },
    { time: "3 PM", temperature: 18 },
    { time: "4 PM", temperature: 18 },
    { time: "5 PM", temperature: 16 },
    { time: "6 PM", temperature: 15 },
    { time: "7 PM", temperature: 14 },
    { time: "8 PM", temperature: 13 },
    { time: "9 PM", temperature: 12 },
  ],
  daily: [
    { day: "Today", condition: "partly-cloudy", high: 18, low: 11 },
    { day: "Mon", condition: "rain", high: 15, low: 10 },
    { day: "Tue", condition: "rain", high: 14, low: 9 },
    { day: "Wed", condition: "cloudy", high: 15, low: 9 },
    { day: "Thu", condition: "clear", high: 17, low: 10 },
    { day: "Fri", condition: "clear", high: 18, low: 11 },
    { day: "Sat", condition: "partly-cloudy", high: 17, low: 11 },
  ],
}

export default function WeatherCardReady() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">
        Mild and partly cloudy in Lisbon this afternoon; pack an umbrella for Monday and Tuesday.
      </p>
      <WeatherCard
        data={lisbon}
        actions={
          <>
            <AnswerCardAction variant="default">
              <UmbrellaIcon data-icon="inline-start" aria-hidden />
              Rain alerts
            </AnswerCardAction>
            <AnswerCardAction>
              <MapIcon data-icon="inline-start" aria-hidden />
              Radar
            </AnswerCardAction>
          </>
        }
      />
    </div>
  )
}
