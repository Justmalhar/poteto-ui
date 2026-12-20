import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

export default function MenubarDefault() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Chat</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarItem>
            New chat
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Search chats
            <MenubarShortcut>⌘K</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>
            Share
            <MenubarShortcut>⇧⌘S</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent className="w-56">
          <MenubarItem>
            Edit last message
            <MenubarShortcut>↑</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Copy last reply
            <MenubarShortcut>⇧⌘C</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent className="w-48">
          <MenubarItem>Keyboard shortcuts</MenubarItem>
          <MenubarItem>Release notes</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
