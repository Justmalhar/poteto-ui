"use client"

import { RefreshCwIcon } from "lucide-react"
import { Message } from "@/components/ai/message"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { RecipeCard, type RecipeData } from "@/components/generative/recipe-card"

const recipe: RecipeData = {
  title: "Crispy chickpea grain bowls",
  source: "Meal prep, keeps 4 days",
  totalTime: "30 min",
  prepTime: "10 min",
  cookTime: "20 min",
  servings: 2,
  calories: 610,
  diets: ["Vegan", "Gluten free", "High protein"],
  allergens: ["Contains sesame"],
  ingredients: [
    { amount: 1, unit: "can", name: "chickpeas", note: "drained and dried" },
    { amount: 0.75, unit: "cup", name: "quinoa" },
    { amount: 1, name: "sweet potato", note: "cubed" },
    { amount: 2, unit: "tbsp", name: "tahini" },
    { amount: 1, unit: "tbsp", name: "maple syrup" },
    { amount: 0.5, name: "lemon", note: "juiced" },
    { amount: 2, unit: "cup", name: "baby spinach" },
  ],
  steps: [
    { text: "Roast the chickpeas and sweet potato at 210\u00B0C, shaking the tray halfway.", timer: "20 min" },
    { text: "Simmer the quinoa in 1\u00BD cups of water until the water is absorbed.", timer: "15 min" },
    { text: "Whisk the tahini, maple, lemon and a splash of water into a pourable sauce." },
    { text: "Build the bowls on the spinach and spoon the sauce over." },
  ],
}

export default function RecipeCardDietary() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <Message role="user">Vegan, gluten free lunch I can prep for the week?</Message>
      <p className="text-prose font-normal text-foreground">These bowls hit both, with about 24 g of protein each. One note: the dressing uses tahini.</p>
      <RecipeCard
        data={recipe}
        actions={
          <AnswerCardAction>
            <RefreshCwIcon data-icon="inline-start" aria-hidden />
            Swap tahini
          </AnswerCardAction>
        }
      />
    </div>
  )
}
