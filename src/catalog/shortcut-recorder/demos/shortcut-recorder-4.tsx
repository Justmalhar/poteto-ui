import { ShortcutKeys, type ShortcutPlatform } from "@/components/ui/shortcut-recorder"

const SHEET = [
  { group: "Chat", rows: [["Send", "Mod+Enter"], ["New line", "Shift+Enter"], ["Edit the last message", "ArrowUp"], ["Stop the agent", "Mod+."]] },
  { group: "Moving around", rows: [["Search chats", "Mod+K"], ["New chat", "Mod+Shift+O"], ["Next chat", "Alt+ArrowDown"], ["Show shortcuts", "Mod+/"]] },
] as const

function Sheet({ platform, title }: { platform: ShortcutPlatform; title: string }) {
  return (
    <div className="flex min-w-0 flex-1 basis-64 flex-col gap-4 rounded-lg bg-card p-4 shadow-ring">
      <p className="text-title font-medium">{title}</p>
      {SHEET.map(({ group, rows }) => (
        <div key={group}>
          <p className="pb-1 text-caption text-muted-foreground">{group}</p>
          <dl>
            {rows.map(([label, value]) => (
              <div key={label} className="flex h-8 items-center justify-between gap-3">
                <dt className="min-w-0 truncate text-ui font-medium">{label}</dt>
                <dd><ShortcutKeys value={value} platform={platform} /></dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}

export default function ShortcutRecorderSheet() {
  return (
    <div className="flex w-full max-w-[600px] flex-wrap gap-3">
      <Sheet platform="mac" title="On a Mac" />
      <Sheet platform="windows" title="On Windows" />
    </div>
  )
}
