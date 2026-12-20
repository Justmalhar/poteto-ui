import { BrainIcon } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

const memories = [
  { variant: "default", title: "Prefers TypeScript over JavaScript", saved: "Saved from a chat yesterday" },
  { variant: "outline", title: "Writes in British English", saved: "Saved last week" },
  { variant: "muted", title: "Keeps answers under five paragraphs", saved: "Saved in March" },
] as const

export default function ItemVariants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {memories.map(({ variant, title, saved }) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon"><BrainIcon /></ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{saved}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
