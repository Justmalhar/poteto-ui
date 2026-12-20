import { Kbd } from "@/components/ui/kbd"

export default function KbdKeys() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Kbd>Esc</Kbd>
      <Kbd>Enter</Kbd>
      <Kbd>Tab</Kbd>
      <Kbd>⌘</Kbd>
      <Kbd>↑</Kbd>
    </div>
  )
}
