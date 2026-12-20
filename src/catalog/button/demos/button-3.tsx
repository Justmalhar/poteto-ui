import { ArrowRightIcon, PaperclipIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonWithIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button>
        <SparklesIcon data-icon="inline-start" />
        Generate
      </Button>
      <Button variant="secondary">
        <PaperclipIcon data-icon="inline-start" />
        Attach
      </Button>
      <Button variant="outline">
        Continue
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  )
}
