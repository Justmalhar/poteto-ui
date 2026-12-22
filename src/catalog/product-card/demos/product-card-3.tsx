"use client"

import { SearchIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { ProductCard, type ProductData } from "@/components/generative/product-card"

const lamp: ProductData = {
  id: "arc-lamp",
  name: "Halo Ceramic Table Lamp",
  brand: "Common Room Home",
  price: 148,
  rating: 4.9,
  reviewCount: 642,
  stock: "out",
  delivery: "Restock expected Jan 12",
  art: "round",
  variants: [
    {
      name: "Glaze",
      options: [
        { id: "sand", label: "Sand", swatch: "var(--chart-4)" },
        { id: "clay", label: "Clay", swatch: "var(--chart-3)" },
        { id: "slate", label: "Slate", swatch: "color-mix(in srgb, black 60%, white)" },
      ],
    },
  ],
}

export default function ProductCardOutOfStock() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Is the Halo lamp back in stock yet?</Message>
      <p className="text-prose font-normal text-foreground">Not yet. The store expects new stock around January 12; I can let you know the moment it lands.</p>
      <ProductCard
        data={lamp}
        actions={
          <AnswerCardAction>
            <SearchIcon data-icon="inline-start" aria-hidden />
            Similar in stock
          </AnswerCardAction>
        }
      />
    </div>
  )
}
