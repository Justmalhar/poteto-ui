"use client"

import { Message } from "@/components/ai/message"
import { RecipeCard, type RecipeData } from "@/components/generative/recipe-card"

const recipe: RecipeData = {
  title: "Five minute miso soup",
  source: "Quick bowls",
  totalTime: "5 min",
  servings: 2,
  calories: 90,
  ingredients: [
    { amount: 500, unit: "ml", name: "dashi or water" },
    { amount: 2, unit: "tbsp", name: "white miso" },
    { amount: 150, unit: "g", name: "silken tofu", note: "cubed" },
    { amount: 2, name: "spring onions", note: "sliced" },
    { amount: 1, unit: "tbsp", name: "dried wakame" },
  ],
  steps: [
    { text: "Bring the dashi to a gentle simmer and add the wakame.", timer: "2 min" },
    { text: "Whisk the miso with a ladle of the hot broth until smooth, then stir it back in." },
    { text: "Add the tofu, warm through without boiling, and top with the spring onions." },
  ],
}

export default function RecipeCardCompact() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Quick miso soup for two?</Message>
      <p className="text-prose font-normal text-foreground">Five minutes, five ingredients. Tap Cook mode to go step by step.</p>
      <RecipeCard data={recipe} compact />
    </div>
  )
}
