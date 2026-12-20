import { Button } from "@/components/ui/button"

export default function ButtonVariants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button>Send</Button>
      <Button variant="secondary">Regenerate</Button>
      <Button variant="outline">Share</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete chat</Button>
      <Button variant="link">Learn more</Button>
    </div>
  )
}
