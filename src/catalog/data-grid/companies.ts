import type { AgentCell, GridColumn, GridRow, GridValue } from "@/components/dashboard/data-grid"

const NAMES = [
  "Halden Robotics", "Quillmoor Paper", "Osterly Foods", "Tidewrack Energy", "Pellan Optics", "Marrowby Health", "Juniper & Slate Interiors", "Corvane Logistics",
  "Brindlecote Farms", "Vessel Nine Marine", "Kestrow Analytics", "Ombra Lighting", "Fennimark Textiles", "Saltgrove Hotels", "Drayforth Rail", "Lumenholt Labs",
]
const FIRST = ["Arden", "Bexley", "Calder", "Dunmore", "Elstow", "Farrow", "Garrick", "Hollin", "Isen", "Jarrow", "Keld", "Lorne", "Merrow", "Norrel", "Orrin", "Pexton", "Quarn", "Rusk", "Selby", "Thorne", "Ulver", "Varley", "Wyke", "Yarrow"]
const LAST = ["Biotech", "Cycles", "Dental", "Freight", "Glass", "Insurance", "Kitchens", "Legal", "Metals", "Mobility", "Networks", "Outdoor", "Payments", "Plastics", "Security", "Software", "Studios", "Tools", "Travel", "Water", "Works"]
const PEOPLE = ["Priya Raman", "Tomás Herrera", "Ingrid Solheim", "Kwame Boateng", "Mei Tanaka", "Lucas Oyelaran", "Noor Haddad", "Elif Demir", "Jonah Whitlock", "Sofia Marchetti", "Arjun Mehta", "Hannah Vogel", "Diego Paredes", "Aoife Brennan", "Yusuf Karim", "Clara Lindqvist"]
const ROLES = ["Head of operations", "Chief operating officer", "VP of supply chain", "Director of procurement"]
const INDUSTRIES = ["Manufacturing", "Health", "Logistics", "Food", "Energy", "Software", "Travel"]
const SIZES = [38, 64, 120, 210, 340, 85, 460, 1250, 27, 720, 155, 96, 2300, 540, 310, 48]
const ROUNDS = [4_200_000, 18_000_000, 61_000_000, 2_500_000, 135_000_000, 9_800_000, 27_500_000, 44_000_000]

// A small hash in place of Math.random, so the server and the browser draw the same table.
const mix = (i: number, salt: number) => {
  let h = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 1597334677)
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return (h ^ (h >>> 16)) >>> 0
}
const pick = <T,>(list: readonly T[], i: number, salt: number) => list[mix(i, salt) % list.length]
const nameAt = (i: number) => {
  if (i < NAMES.length) return NAMES[i]
  const n = i - NAMES.length
  const again = Math.floor(n / (FIRST.length * LAST.length))
  return `${FIRST[n % FIRST.length]} ${LAST[(Math.floor(n / FIRST.length) + n) % LAST.length]}${again ? ` ${again + 1}` : ""}`
}
const siteOf = (name: string) => `https://${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.example`

export const COMPANY_COLUMNS: GridColumn[] = [
  { id: "name", label: "Company", type: "text", width: 196 },
  { id: "size", label: "Team size", type: "agent", question: "How many people work there today? Prefer the company's own site over job boards.", answer: { type: "number" }, width: 116, costPerCell: 0.008 },
  { id: "funding", label: "Funding", type: "agent", question: "How much money have they raised in total, in US dollars?", answer: { type: "number", format: { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 } }, width: 124, costPerCell: 0.012 },
  { id: "contact", label: "Contact", type: "agent", question: "Who runs operations or procurement?", answer: { type: "person" }, width: 184, costPerCell: 0.015 },
  { id: "industry", label: "Industry", type: "choice", options: INDUSTRIES, width: 140 },
  { id: "site", label: "Website", type: "link", width: 190 },
  { id: "added", label: "Added", type: "date", width: 124 },
  { id: "customer", label: "Customer", type: "checkbox", width: 104 },
]

/** What the scripted agent finds for one cell. The same company always gets the same answer. */
export function findAnswer(row: GridRow, column: GridColumn): AgentCell {
  const i = Number(row.id.slice(1))
  const name = String(row.values.name)
  const site = siteOf(name)
  const luck = mix(i, column.id.length * 13 + column.id.charCodeAt(0)) % 40
  if (luck === 0) return { status: "failed", error: `${new URL(site).host} did not answer after three tries.` }
  if (column.id === "size") {
    const value = pick(SIZES, i, 2)
    if (luck < 5)
      return { status: "unsure", value, reason: "Two pages disagree. The careers page is newer, so its number is used.", sources: [
        { title: "Careers", url: `${site}/careers`, quote: `Join a team of ${value}` },
        { title: "About us", url: `${site}/about`, quote: `Our ${Math.round(value * 0.7)} people work from three offices` },
      ] }
    return { status: "filled", value, reason: "Stated on the company's own page.", sources: [{ title: "Careers", url: `${site}/careers`, quote: `Join a team of ${value}` }] }
  }
  if (column.id === "funding") {
    if (luck < 9) return { status: "not-found", reason: "No round has been announced. The founders say the company is self funded.", sources: [{ title: "Our story", url: `${site}/about` }] }
    const value = pick(ROUNDS, i, 5)
    if (luck < 12) return { status: "unsure", value, reason: "One article gives the total. The company has not confirmed it.", sources: [{ title: `${name} raises new round`, url: "https://ledgerpost.example/funding", quote: `bringing the total to $${value / 1e6} million` }] }
    return { status: "filled", value, reason: "Added up from the announced rounds.", sources: [{ title: "Press releases", url: `${site}/press` }, { title: `${name} raises new round`, url: "https://ledgerpost.example/funding" }] }
  }
  if (column.id === "contact") {
    const value = pick(PEOPLE, i, 11)
    const role = pick(ROLES, i, 3)
    if (luck < 6) return { status: "unsure", value, reason: `Listed as ${role.toLowerCase()} two years ago. No newer page names anyone.`, sources: [{ title: "Team", url: `${site}/team`, quote: `${value}, ${role}` }] }
    return { status: "filled", value, reason: `${role} since 2023.`, sources: [{ title: "Team", url: `${site}/team`, quote: `${value}, ${role}` }] }
  }
  // A column someone asked for in the demo: any believable value of the right kind.
  const field = column.type === "agent" ? column.answer : column
  const value: GridValue =
    field.type === "choice" ? pick(field.options, i, 17)
    : field.type === "checkbox" ? mix(i, 19) % 3 > 0
    : field.type === "number" ? mix(i, 23) % 90 + 4
    : field.type === "person" ? pick(PEOPLE, i, 29)
    : field.type === "link" ? site
    : field.type === "date" ? `202${mix(i, 31) % 5}-0${(mix(i, 37) % 9) + 1}-14`
    : pick(["Yes, on the pricing page", "Only in Europe", "Planned for next year", "Yes, since 2022"], i, 41)
  if (luck < 6) return { status: "not-found", reason: "No page on their site says." }
  return { status: luck < 11 ? "unsure" : "filled", value, reason: "Read from the product page.", sources: [{ title: "Product", url: `${site}/product` }] }
}

/** Companies with nothing looked up yet. */
export function makeCompanies(count: number): GridRow[] {
  return Array.from({ length: count }, (_, i) => {
    const name = nameAt(i)
    return {
      id: `c${i}`,
      values: {
        name,
        industry: pick(INDUSTRIES, i, 1),
        site: siteOf(name),
        added: `2026-${String((mix(i, 43) % 9) + 1).padStart(2, "0")}-${String((mix(i, 47) % 28) + 1).padStart(2, "0")}`,
        customer: mix(i, 53) % 4 === 0,
      },
    }
  })
}

/** The same companies part way through a run: most cells answered, one in `gap` still in the queue. */
export function partlyFilled(rows: GridRow[], gap: number): GridRow[] {
  const agents = COMPANY_COLUMNS.filter((column) => column.type === "agent")
  return rows.map((row, i) => ({
    ...row,
    answers: Object.fromEntries(agents.map((column, c) => [column.id, mix(i, c + 61) % gap === 0 ? ({ status: "waiting" } as const) : findAnswer(row, column)])),
  }))
}
