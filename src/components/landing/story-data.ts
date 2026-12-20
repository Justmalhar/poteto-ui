import type { StockQuote } from "@/components/generative/stock-card"
import type { WeatherData } from "@/components/generative/weather-card"

export const NVDA: StockQuote = {
  symbol: "NVDA",
  name: "NVIDIA Corporation",
  exchange: "NASDAQ",
  asOf: "Close Dec 18",
  price: 182.46,
  change: 4.31,
  changePercent: 2.42,
  series: [178.1, 178.9, 177.6, 179.4, 180.2, 179.8, 181.1, 180.6, 181.9, 182.8, 182.1, 182.46],
  stats: { open: 178.4, high: 183.12, low: 177.21, volume: 214_830_000, marketCap: 4_450_000_000_000, pe: 51.3 },
}

export const LISBON: WeatherData = {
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
    { time: "4 PM", temperature: 18 },
    { time: "6 PM", temperature: 16 },
    { time: "8 PM", temperature: 13 },
    { time: "10 PM", temperature: 12 },
  ],
  daily: [
    { day: "Fri", condition: "partly-cloudy", high: 18, low: 11 },
    { day: "Sat", condition: "rain", high: 15, low: 10 },
    { day: "Sun", condition: "rain", high: 14, low: 9 },
    { day: "Mon", condition: "cloudy", high: 15, low: 9 },
    { day: "Tue", condition: "clear", high: 17, low: 10 },
  ],
}

// Words revealed by a clock: `progress` from 0 to 1 shows that share of the text, whole words only.
export function wordsAt(text: string, progress: number) {
  const words = text.split(" ")
  const count = Math.round(Math.min(1, Math.max(0, progress)) * words.length)
  return words.slice(0, count).join(" ")
}

// Share of the way from `start` to `end` that `t` has reached, clamped to 0 and 1.
export function span(t: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (t - start) / (end - start)))
}
