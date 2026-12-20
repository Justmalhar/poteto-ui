import { GlobeIcon, ImageIcon, LockIcon, PaperclipIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DropdownMenuStates() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" size="icon" aria-label="Add to message" />}>
        <PlusIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Attach</DropdownMenuLabel>
          <DropdownMenuItem>
            <PaperclipIcon />
            Upload a file
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <ImageIcon />
            Generate image
            <LockIcon className="ml-auto" />
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel inset>Tools</DropdownMenuLabel>
          <DropdownMenuItem>
            <GlobeIcon />
            Search the web
          </DropdownMenuItem>
          <DropdownMenuItem inset>Run code</DropdownMenuItem>
          <DropdownMenuItem inset disabled>
            Use computer
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
