import { GlobeIcon } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

export default function ItemSizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {(["default", "sm", "xs"] as const).map((size) => (
        <Item key={size} size={size} variant="outline">
          <ItemMedia variant="icon"><GlobeIcon /></ItemMedia>
          <ItemContent>
            <ItemTitle>Web search</ItemTitle>
            <ItemDescription>Size {size}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
