import { CodeIcon, GlobeIcon, ImageIcon } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"

const tools = [
  { size: "default", icon: GlobeIcon, title: "Web search", body: "Finds fresh sources and cites them" },
  { size: "sm", icon: CodeIcon, title: "Code interpreter", body: "Runs Python on your files" },
  { size: "xs", icon: ImageIcon, title: "Image generation", body: "Draws from a text prompt" },
] as const

export default function ItemSizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {tools.map(({ size, icon: Icon, title, body }) => (
        <Item key={size} size={size} variant="outline">
          <ItemMedia variant="icon"><Icon /></ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{body}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  )
}
