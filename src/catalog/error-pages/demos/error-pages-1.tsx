"use client"

import { ErrorPage } from "@/components/templates/error-pages"

const PAGES = [
  { id: "plum", title: "Plum cake for eight", detail: "Recipe, saved in August" },
  { id: "plum-jam", title: "What to do with too many plums", detail: "Chat from September 14" },
  { id: "cakes", title: "Cakes without butter", detail: "Collection, 11 recipes" },
  { id: "rye", title: "Rye bread, day by day", detail: "Chat from November 2" },
  { id: "week", title: "Dinners for this week", detail: "Plan, 5 of 7 days filled" },
]

const search = (text: string) => {
  const words = text.toLowerCase().split(/\s+/)
  return PAGES.filter((page) => words.some((word) => word.length > 2 && page.title.toLowerCase().includes(word)))
}

export default function ErrorPagesNotFound() {
  return (
    <div className="h-[720px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <ErrorPage
        kind="not-found"
        tried="fennel.example/recipies/plum-cake"
        description="The address has a typo, so these are the closest pages. You can also ask for it below."
        matches={PAGES.slice(0, 3)}
        onAsk={search}
        links={[{ label: "All recipes", href: "#" }]}
      />
    </div>
  )
}
