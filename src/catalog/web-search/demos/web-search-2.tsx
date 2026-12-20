import { WebSearch } from "@/components/ai/web-search"

const QUERIES = [
  {
    query: "kyoto autumn foliage peak 2026",
    results: [
      { url: "https://www.japan-guide.com/e/e2014.html", title: "Autumn leaves forecast for Kyoto" },
      { url: "https://kyoto.travel/en/see-and-do/autumn", title: "Autumn in Kyoto" },
      { url: "https://www.jnto.go.jp/autumn-leaves", title: "Koyo forecast by region" },
    ],
  },
  {
    query: "tofukuji eikando crowds weekday morning",
    results: [
      { url: "https://www.insidekyoto.com/tofuku-ji-temple", title: "Tofuku-ji Temple guide" },
      { url: "https://www.reddit.com/r/JapanTravel/comments/kyoto_autumn", title: "Beat the crowds at Eikando" },
    ],
  },
  {
    query: "arashiyama night illumination dates",
    results: [
      { url: "https://www.hanatouro.jp/e/", title: "Arashiyama Hanatouro" },
      { url: "https://kyoto.travel/en/events/illumination", title: "Seasonal illuminations" },
      { url: "https://www.timeout.com/kyoto/things-to-do/autumn-light-ups", title: "Best autumn light ups in Kyoto" },
    ],
  },
]

export default function WebSearchDone() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <WebSearch queries={QUERIES} />
      <p className="text-prose font-normal text-foreground">
        Peak color in Kyoto usually lands between November 20 and early December. Go to Tofuku-ji right at opening on a weekday, and save Arashiyama for the evening light up.
      </p>
    </div>
  )
}
