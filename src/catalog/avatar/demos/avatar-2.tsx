import { BotIcon, SparklesIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function AvatarFallbacks() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage src="data:," alt="Priya Raman" />
        <AvatarFallback>PR</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback className="text-ink-3"><BotIcon className="size-5" /></AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback className="bg-primary text-primary-foreground"><SparklesIcon className="size-5" /></AvatarFallback>
      </Avatar>
    </div>
  )
}
