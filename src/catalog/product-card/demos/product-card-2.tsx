"use client"

import { ArrowRightLeftIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { ProductCompareCard, type ProductData } from "@/components/generative/product-card"

const speakers: ProductData[] = [
  {
    id: "orbit",
    name: "Orbit Mini",
    brand: "Hollow Audio",
    price: 79,
    originalPrice: 99,
    rating: 4.4,
    reviewCount: 1204,
    stock: "in",
    art: "round",
    tone: "var(--chart-1)",
    specs: [
      { label: "Battery", value: "12 hours" },
      { label: "Waterproof", value: "IP67" },
      { label: "Weight", value: "310 g" },
    ],
  },
  {
    id: "drift",
    name: "Drift Go",
    brand: "Saltline",
    price: 129,
    rating: 4.8,
    reviewCount: 3467,
    stock: "in",
    art: "box",
    tone: "var(--chart-5)",
    tag: "Best value",
    specs: [
      { label: "Battery", value: "20 hours" },
      { label: "Waterproof", value: "IP67" },
      { label: "Weight", value: "540 g" },
    ],
  },
  {
    id: "beacon",
    name: "Beacon Max",
    brand: "Hollow Audio",
    price: 199,
    rating: 4.6,
    reviewCount: 812,
    stock: "low",
    stockCount: 4,
    art: "bottle",
    tone: "var(--chart-2)",
    specs: [
      { label: "Battery", value: "24 hours" },
      { label: "Waterproof", value: "IPX5" },
      { label: "Weight", value: "980 g" },
    ],
  },
]

export default function ProductCardCompare() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Compare a few waterproof speakers under $200</Message>
      <p className="text-prose font-normal text-foreground">Drift Go is the sweet spot: almost double the Orbit&apos;s battery for $50 more, and it floats.</p>
      <ProductCompareCard
        data={speakers}
        title="Waterproof speakers"
        source="Prices from three stores, today"
        actions={
          <AnswerCardAction>
            <ArrowRightLeftIcon data-icon="inline-start" aria-hidden />
            Full comparison
          </AnswerCardAction>
        }
      />
    </div>
  )
}
