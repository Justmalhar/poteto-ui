import { Separator } from "@/components/ui/separator"

export default function SeparatorHorizontal() {
  return (
    <div className="w-full max-w-sm">
      <p className="text-label font-medium">Data controls</p>
      <p className="text-ui text-muted-foreground">Choose what the assistant keeps.</p>
      <Separator className="my-3" />
      <div className="flex flex-col gap-2 text-ui">
        <p>Improve the model for everyone</p>
        <p>Chat history and training</p>
      </div>
    </div>
  )
}
