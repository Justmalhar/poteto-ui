import type { CalendarEventData } from "@/components/generative/event-card"
import type { OrderData } from "@/components/generative/order-status"
import type { PlaceData } from "@/components/generative/place-card"
import type { StockQuote } from "@/components/generative/stock-card"
import type { TableAnswerData } from "@/components/generative/table-answer"
import type { WeatherData } from "@/components/generative/weather-card"

type ToolResult =
  | { card: "weather"; data: WeatherData }
  | { card: "stock"; data: StockQuote }
  | { card: "order"; data: OrderData }
  | { card: "place"; data: PlaceData }
  | { card: "event"; data: CalendarEventData }
  | { card: "table"; data: TableAnswerData }

type CardKind = ToolResult["card"]

type ToolScript = ToolResult & {
  keywords: RegExp
  /** Function name as a model would call it. */
  tool: string
  description: string
  args: Record<string, unknown>
  reply: string
  suggestion: string
}

const WEATHER: WeatherData = {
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

const STOCK: StockQuote = {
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

const ORDER: OrderData = {
  orderId: "#48213",
  merchant: "Field Supply Co.",
  status: "shipped",
  eta: "Thursday, Dec 24",
  carrier: "UPS",
  trackingNumber: "1Z 999 AA1 0123",
  timeline: { placed: "Dec 18", packed: "Dec 19", shipped: "Dec 20" },
  items: [
    { name: "Merino crew sweater", variant: "Oat, M", quantity: 1, price: 128, swatch: "color-mix(in srgb, var(--chart-4) 30%, var(--card))" },
    { name: "Wool hiking socks", variant: "Charcoal", quantity: 2, price: 24, swatch: "var(--color-ink-64)" },
  ],
}

const PLACE: PlaceData = {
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
    { author: "Priya N.", rating: 5, when: "2 weeks ago", text: "The morning bun alone is worth the line. Big airy room, lots of seating, and the coffee holds up." },
    { author: "Marcus L.", rating: 4, when: "1 month ago", text: "Great bread and sandwiches. Gets loud at lunch, so come before 11 if you want to work." },
  ],
}

const EVENT: CalendarEventData = {
  title: "Design review: composer v2",
  start: "2026-12-22T14:00",
  end: "2026-12-22T14:45",
  calendar: "Work calendar",
  conference: "meet.example.com/poteto-design",
  attendees: [{ name: "Ana Ruiz" }, { name: "Kenji Sato" }, { name: "Leah Cohen" }, { name: "Omar Haddad" }, { name: "Ivy Chen" }, { name: "Sam Patel" }],
}

const TABLE: TableAnswerData = {
  title: "Model pricing per million tokens",
  source: "Provider price pages, Dec 2026",
  columns: [
    { key: "model", label: "Model" },
    { key: "input", label: "Input", type: "number", format: { style: "currency", currency: "USD" } },
    { key: "output", label: "Output", type: "number", format: { style: "currency", currency: "USD" } },
    { key: "context", label: "Context", type: "number", format: { notation: "compact" } },
    { key: "latency", label: "p50 ms", type: "number" },
  ],
  rows: [
    { model: "Opus 5.5", input: 15, output: 75, context: 1_000_000, latency: 820 },
    { model: "Sonnet 5.5", input: 3, output: 15, context: 1_000_000, latency: 410 },
    { model: "Haiku 5.5", input: 0.8, output: 4, context: 200_000, latency: 190 },
    { model: "Fable 5.2", input: 20, output: 100, context: 1_000_000, latency: 1240 },
  ],
}

// Comparison is checked first, so "compare NVDA vs AMD" is a table rather than one quote.
const TOOLS: ToolScript[] = [
  {
    card: "table",
    data: TABLE,
    keywords: /compare|comparison| vs |versus|side by side|table|pricing/i,
    tool: "compare_models",
    description: "Opus, Sonnet, Haiku and Fable",
    args: { models: ["opus-5.5", "sonnet-5.5", "haiku-5.5", "fable-5.2"], fields: ["input", "output", "context", "latency"] },
    reply: "Here are the four models side by side. Press a column header to sort, or copy the table as CSV.",
    suggestion: "Compare Claude models on price",
  },
  {
    card: "weather",
    data: WEATHER,
    keywords: /weather|rain|forecast|temperature|umbrella|sunny|cold|warm/i,
    tool: "get_weather",
    description: "Lisbon, 7 day forecast",
    args: { location: "Lisbon, PT", unit: "C", days: 7 },
    reply: "Mild and partly cloudy in Lisbon this afternoon. Pack an umbrella for Monday and Tuesday, then it clears up for the rest of the week.",
    suggestion: "Weather in Lisbon this week",
  },
  {
    card: "stock",
    data: STOCK,
    keywords: /stock|share|ticker|nvda|nvidia|market|price|quote/i,
    tool: "get_quote",
    description: "NVDA on NASDAQ",
    args: { symbol: "NVDA", range: "1d" },
    reply: "NVIDIA closed up 2.4% yesterday at $182.46, finishing near the top of its day range on heavy volume.",
    suggestion: "How is NVDA doing today?",
  },
  {
    card: "order",
    data: ORDER,
    keywords: /order|package|parcel|track|deliver|shipping|shipped/i,
    tool: "track_order",
    description: "Order #48213",
    args: { order_id: "48213", merchant: "fieldsupply" },
    reply: "Your order shipped on Dec 20 with UPS and should arrive on Christmas Eve.",
    suggestion: "Where is my order #48213?",
  },
  {
    card: "place",
    data: PLACE,
    keywords: /cafe|coffee|restaurant|bakery|near|place|lunch|brunch|\beat\b|work from/i,
    tool: "search_places",
    description: "Quiet cafes near Mission District",
    args: { query: "cafe with seating", near: "Mission District, San Francisco", open_now: true },
    reply: "The closest spot with seating and good pastries is Tartine Manufactory, about a 12 minute walk. Come before 11 if you want a quiet table.",
    suggestion: "Find a cafe to work from nearby",
  },
  {
    card: "event",
    data: EVENT,
    keywords: /meeting|calendar|event|schedule|invite|review|when is/i,
    tool: "get_event",
    description: "Design review on your work calendar",
    args: { calendar: "work", query: "design review", window: "next 7 days" },
    reply: "Ana sent an invite for Tuesday afternoon. It fits between your 1:00 and 3:30, and six people are invited.",
    suggestion: "When is the design review?",
  },
]

const pickTool = (prompt: string) => TOOLS.find((tool) => tool.keywords.test(prompt))

const FALLBACK_REPLY =
  "I answer with live cards from six sample tools: weather, stock quotes, order tracking, places, calendar events and comparison tables. Pick one below or ask about any of them."

export { TOOLS, pickTool, FALLBACK_REPLY }
export type { ToolScript, ToolResult, CardKind }
