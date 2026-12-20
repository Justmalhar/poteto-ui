import { CopyIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const actions = [
  { label: "Copy", icon: CopyIcon },
  { label: "Regenerate", icon: RefreshCwIcon },
  { label: "Good response", icon: ThumbsUpIcon },
  { label: "Bad response", icon: ThumbsDownIcon },
]

export default function TooltipMessageActions() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <p className="text-prose">Paris is the capital of France, on the Seine in the north of the country.</p>
      <TooltipProvider>
        <div className="-ml-1.5 flex gap-0.5">
          {actions.map(({ label, icon: Icon }) => (
            <Tooltip key={label}>
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} />}>
                <Icon className="text-ink-3" />
              </TooltipTrigger>
              <TooltipContent side="bottom">{label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
    </div>
  )
}
