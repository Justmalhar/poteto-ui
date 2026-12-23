import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { SplitButton } from "@/components/ui/split-button"

const menu = (
  <>
    <DropdownMenuItem>Export as Markdown</DropdownMenuItem>
    <DropdownMenuItem>Export as JSON</DropdownMenuItem>
  </>
)

export default function SplitButtonStyles() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <SplitButton menu={menu} menuLabel="More ways to export">Export</SplitButton>
        <SplitButton variant="secondary" menu={menu} menuLabel="More ways to export">Export</SplitButton>
        <SplitButton variant="outline" menu={menu} menuLabel="More ways to export">Export</SplitButton>
        <SplitButton variant="destructive" menu={menu} menuLabel="More ways to delete">Delete</SplitButton>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SplitButton size="lg" variant="secondary" menu={menu} menuLabel="More ways to export">Large</SplitButton>
        <SplitButton size="sm" variant="secondary" menu={menu} menuLabel="More ways to export">Small</SplitButton>
        <SplitButton size="xs" variant="secondary" menu={menu} menuLabel="More ways to export">Extra small</SplitButton>
      </div>
    </div>
  )
}
