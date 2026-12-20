import { DownloadIcon, PrinterIcon, Trash2Icon } from "lucide-react"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"

export default function MenubarSubmenus() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarSub>
            <MenubarSubTrigger>
              <DownloadIcon />
              Export chat
            </MenubarSubTrigger>
            <MenubarSubContent className="w-40">
              <MenubarItem>Markdown</MenubarItem>
              <MenubarItem>PDF</MenubarItem>
              <MenubarItem>JSON</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarItem disabled>
            <PrinterIcon />
            Print
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <Trash2Icon />
            Clear history
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu disabled>
        <MenubarTrigger>Team</MenubarTrigger>
      </MenubarMenu>
    </Menubar>
  )
}
