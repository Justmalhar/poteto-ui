import { Separator } from "@/components/ui/separator"

export default function SeparatorMenu() {
  return (
    <div className="flex w-52 flex-col rounded-lg bg-card p-1.5 text-ui font-medium shadow-ring">
      <div className="flex h-9 items-center rounded-sm px-2.5">Rename</div>
      <div className="flex h-9 items-center rounded-sm px-2.5">Pin to sidebar</div>
      <div className="flex h-9 items-center rounded-sm px-2.5">Move to project</div>
      <Separator className="my-1" />
      <div className="flex h-9 items-center rounded-sm px-2.5 text-destructive-ink">Delete chat</div>
    </div>
  )
}
