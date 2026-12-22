import { catalog } from "@/catalog/generated"
import { TIER_LABELS, type CatalogMeta, type Tier } from "@/catalog/types"
import { ALIASES } from "@/components/docs/search-match"

// The site search needs every typed word to match, which suits a name. An agent describes a need in a sentence,
// so here each word adds to the score and rare words count for more.
const STOP = new Set("a an and any app are as at be before by can for from get has have how i in into is it its let like make me my need of on or our people person show so some that the their then this to up ui use user users want we when where which while with you your add build create component components poteto react".split(" "))

const stem = (word: string) => word.replace(/ies$/, "y").replace(/(?<=\w{3})(?:ings?|ed|es|s|e)$/, "").replace(/([bdgmnprt])\1$/, "$1")
const words = (text: string) =>
  text.toLowerCase().replace(/\b(screen|view)(s?)\b/g, "page$2").split(/[^a-z0-9]+/).filter((word) => word.length > 1 && !STOP.has(word)).map(stem)

const FIELDS: [weight: number, text: (item: CatalogMeta) => string][] = [
  [6, (item) => `${item.name} ${item.title}`],
  [5, (item) => ALIASES[item.name] ?? ""],
  [3, (item) => `${item.description} ${item.category}`],
  [2, (item) => `${TIER_LABELS[item.tier].title} ${TIER_LABELS[item.tier].blurb}`],
  [1.5, (item) => `${item.lead} ${item.demos.map((demo) => `${demo.title} ${demo.description}`).join(" ")}`],
]

// Word to its best field weight, per item. Built once per process.
const index = catalog.map((item) => {
  const weights = new Map<string, number>()
  for (const [weight, text] of FIELDS) for (const word of words(text(item))) weights.set(word, Math.max(weights.get(word) ?? 0, weight))
  return { item, weights }
})
const found = new Map<string, number>()
for (const { weights } of index) for (const word of weights.keys()) found.set(word, (found.get(word) ?? 0) + 1)

export function searchCatalog(query: string, limit: number, tier?: Tier): CatalogMeta[] {
  const wanted = [...new Set(words(query))]
  return index
    .filter(({ item }) => !tier || item.tier === tier)
    .map(({ item, weights }) => {
      const matched = wanted.filter((word) => weights.has(word))
      const sum = matched.reduce((total, word) => total + weights.get(word)! * Math.log(1 + catalog.length / found.get(word)!), 0)
      // An item that covers the whole sentence beats one that has a single word of it in its name.
      return { item, score: (sum * matched.length) / wanted.length }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item)
}
