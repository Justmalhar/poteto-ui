import { Kbd, KbdGroup } from "@/components/ui/kbd"

const shortcuts = [
  { label: "New chat", keys: ["⌘", "Shift", "O"] },
  { label: "Search chats", keys: ["⌘", "K"] },
  { label: "Toggle sidebar", keys: ["⌘", "B"] },
]

export default function KbdChords() {
  return (
    <dl className="flex w-64 flex-col gap-2">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.label} className="flex items-center justify-between">
          <dt className="text-ui text-muted-foreground">{shortcut.label}</dt>
          <dd className="flex">
            <KbdGroup>
              {shortcut.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  )
}
