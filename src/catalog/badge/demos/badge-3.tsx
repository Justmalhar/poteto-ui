import { ArrowUpRightIcon, CheckIcon, SparklesIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function BadgeIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>
        <SparklesIcon data-icon="inline-start" />
        Pro
      </Badge>
      <Badge variant="wash">
        <CheckIcon data-icon="inline-start" />
        Verified
      </Badge>
      <Badge variant="outline" render={<a href="#changelog" />}>
        Changelog
        <ArrowUpRightIcon data-icon="inline-end" />
      </Badge>
    </div>
  )
}
