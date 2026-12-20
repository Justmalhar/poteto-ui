import { FileTextIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

export default function ItemDefault() {
  return (
    <Item variant="outline" className="max-w-md">
      <ItemMedia variant="icon"><FileTextIcon /></ItemMedia>
      <ItemContent>
        <ItemTitle>Pricing proposal draft</ItemTitle>
        <ItemDescription>Generated from 3 sources, edited 4 minutes ago</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="secondary" size="sm">Review</Button>
      </ItemActions>
    </Item>
  )
}
