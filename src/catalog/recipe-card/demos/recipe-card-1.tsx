"use client"

import { BookmarkIcon, ShoppingCartIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { RecipeCard, type RecipeData } from "@/components/generative/recipe-card"

const recipe: RecipeData = {
  title: "Lemon garlic chicken traybake",
  source: "Weeknight dinners, serves 4",
  totalTime: "45 min",
  prepTime: "10 min",
  cookTime: "35 min",
  servings: 4,
  calories: 520,
  ingredients: [
    { amount: 8, name: "chicken thighs", note: "bone in, skin on" },
    { amount: 700, unit: "g", name: "baby potatoes", note: "halved" },
    { amount: 1, name: "lemon", note: "sliced" },
    { amount: 6, name: "garlic cloves", note: "smashed" },
    { amount: 3, unit: "tbsp", name: "olive oil" },
    { amount: 1.5, unit: "tsp", name: "flaky salt" },
    { amount: 0.5, unit: "tsp", name: "chilli flakes" },
    { amount: 4, name: "thyme sprigs" },
  ],
  steps: [
    { text: "Heat the oven to 220\u00B0C and line a large tray." },
    { text: "Toss the potatoes, garlic and lemon with half the oil and salt, then spread them out." },
    { text: "Rub the chicken with the rest of the oil, salt and the chilli, and nestle it skin up between the potatoes." },
    { text: "Roast until the skin is deep golden and the potatoes are crisp at the edges.", timer: "35 min" },
    { text: "Scatter the thyme over and rest for five minutes before serving.", timer: "5 min" },
  ],
}

export default function RecipeCardFull() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Something easy with chicken thighs for four tonight?</Message>
      <p className="text-prose font-normal text-foreground">A one tray dinner: everything roasts together in 35 minutes. Change the servings and the amounts follow.</p>
      <RecipeCard
        data={recipe}
        actions={
          <>
            <AnswerCardAction>
              <ShoppingCartIcon data-icon="inline-start" aria-hidden />
              Add to list
            </AnswerCardAction>
            <AnswerCardAction>
              <BookmarkIcon data-icon="inline-start" aria-hidden />
              Save
            </AnswerCardAction>
          </>
        }
      />
    </div>
  )
}
