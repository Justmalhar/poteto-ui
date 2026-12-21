import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"

const chats = [
  { title: "Debug the webhook retry loop", time: "Now", active: true },
  { title: "Draft a launch email for v2", time: "2h" },
  { title: "Explain vector index tradeoffs", time: "Yesterday" },
  { title: "Plan a 3 day trip to Kyoto", time: "Mon" },
]

export default function ItemChatHistory() {
  return (
    <ItemGroup className="w-64 rounded-lg bg-card p-1.5 shadow-ring">
      {chats.map((chat) => (
        <div key={chat.title} role="listitem">
          <Item
            size="xs"
            variant={chat.active ? "muted" : "default"}
            aria-current={chat.active ? "page" : undefined}
            render={<a href="#" />}
          >
            <ItemContent className="min-w-0">
              <ItemTitle className="block w-full truncate">{chat.title}</ItemTitle>
            </ItemContent>
            <ItemDescription className="shrink-0">{chat.time}</ItemDescription>
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
