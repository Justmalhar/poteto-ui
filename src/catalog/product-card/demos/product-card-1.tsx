"use client"

import { HeartIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { ProductCard, type ProductData } from "@/components/generative/product-card"

const bottle: ProductData = {
  id: "trail-bottle",
  name: "Trailhead Insulated Bottle",
  brand: "Fernway Outfitters",
  price: 34,
  originalPrice: 42,
  rating: 4.7,
  reviewCount: 2318,
  stock: "in",
  delivery: "Free delivery Tue, Dec 29",
  art: "bottle",
  variants: [
    {
      name: "Colour",
      options: [
        { id: "moss", label: "Moss", swatch: "var(--chart-5)" },
        { id: "ember", label: "Ember", swatch: "var(--chart-3)" },
        { id: "lake", label: "Lake", swatch: "var(--chart-1)" },
      ],
    },
    {
      name: "Size",
      options: [
        { id: "20", label: "20 oz", price: 29 },
        { id: "32", label: "32 oz" },
        { id: "40", label: "40 oz", price: 39, available: false },
      ],
    },
  ],
}

export default function ProductCardSingle() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">I need a water bottle that keeps drinks cold all day on a hike</Message>
      <p className="text-prose font-normal text-foreground">This one holds ice for about 24 hours and is on sale this week. The 32 oz fits most pack pockets.</p>
      <ProductCard
        data={bottle}
        defaultSelection={{ Size: "32" }}
        actions={
          <AnswerCardAction>
            <HeartIcon data-icon="inline-start" aria-hidden />
            Save
          </AnswerCardAction>
        }
      />
    </div>
  )
}
