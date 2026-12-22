import { FileSpreadsheetIcon, ImageIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item"

const files = [
  { name: "revenue-q3.csv", meta: "CSV, 48 KB", icon: FileSpreadsheetIcon },
  { name: "dashboard-mock.png", meta: "PNG, 1.2 MB", icon: ImageIcon },
]

export default function ItemAttachments() {
  return (
    <ItemGroup className="w-full max-w-sm gap-0 rounded-lg bg-card p-1 shadow-ring">
      {files.map((file, index) => (
        <div key={file.name} role="listitem">
          {index > 0 && <ItemSeparator className="mx-3 my-0 data-horizontal:w-auto" />}
          <Item size="sm">
            <ItemMedia variant="icon"><file.icon /></ItemMedia>
            <ItemContent>
              <ItemTitle>{file.name}</ItemTitle>
              <ItemDescription>{file.meta}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label={`Remove ${file.name}`}><XIcon /></Button>
            </ItemActions>
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
