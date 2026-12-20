import { BrainIcon } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

export default function ItemVariants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia variant="icon"><BrainIcon /></ItemMedia>
          <ItemContent>
            <ItemTitle>Prefers TypeScript over JavaScript</ItemTitle>
            <ItemDescription>Saved memory, {variant} variant</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
