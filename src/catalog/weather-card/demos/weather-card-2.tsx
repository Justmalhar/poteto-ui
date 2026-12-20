"use client"

import * as React from "react"
import { MapIcon, RotateCcwIcon, UmbrellaIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { WeatherCard, type WeatherData } from "@/components/generative/weather-card"

const oslo: WeatherData = {
  location: "Oslo, Norway",
  source: "Open-Meteo, 9:00 AM local",
  unit: "C",
  temperature: -4,
  condition: "snow",
  high: -2,
  low: -8,
  hourly: [
    { time: "9 AM", temperature: -4 },
    { time: "10 AM", temperature: -3 },
    { time: "11 AM", temperature: -3 },
    { time: "12 PM", temperature: -2 },
    { time: "1 PM", temperature: -2 },
    { time: "2 PM", temperature: -3 },
    { time: "3 PM", temperature: -5 },
    { time: "4 PM", temperature: -6 },
  ],
  daily: [
    { day: "Today", condition: "snow", high: -2, low: -8 },
    { day: "Mon", condition: "snow", high: -3, low: -9 },
    { day: "Tue", condition: "cloudy", high: -1, low: -6 },
    { day: "Wed", condition: "fog", high: 0, low: -4 },
    { day: "Thu", condition: "clear", high: -2, low: -10 },
    { day: "Fri", condition: "clear", high: -4, low: -12 },
    { day: "Sat", condition: "cloudy", high: -1, low: -7 },
  ],
}

export default function WeatherCardLoading() {
  const [data, setData] = React.useState<WeatherData | undefined>()
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setData(oslo), 1800)
    return () => window.clearTimeout(timer)
  }, [run])

  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Checking the forecast for Oslo before your Monday flight.</p>
      <WeatherCard
        data={data}
        actions={
          <>
            <AnswerCardAction variant="default">
              <UmbrellaIcon data-icon="inline-start" aria-hidden />
              Snow alerts
            </AnswerCardAction>
            <AnswerCardAction>
              <MapIcon data-icon="inline-start" aria-hidden />
              Radar
            </AnswerCardAction>
          </>
        }
      />
      <Button variant="ghost" size="sm" className="self-start" onClick={() => {
          setData(undefined)
          setRun((r) => r + 1)
        }}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
