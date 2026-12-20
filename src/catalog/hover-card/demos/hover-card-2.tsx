import { GlobeIcon } from "lucide-react"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

export default function HoverCardCitation() {
  return (
    <p className="max-w-md text-prose">
      Octopuses have three hearts and blue, copper based blood
      <HoverCard>
        <HoverCardTrigger
          href="#"
          className="mx-1 inline-flex h-5 items-center rounded-full bg-wash px-1.5 align-[2px] text-meta font-medium text-muted-foreground hover:bg-wash-firm hover:text-foreground"
        >
          1
        </HoverCardTrigger>
        <HoverCardContent side="top" className="w-80">
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
              <GlobeIcon className="size-3.5 text-ink-3" />
              oceanlife.example.org
            </span>
            <span className="text-label font-medium">How octopus circulation works</span>
            <span className="line-clamp-3 text-ui text-muted-foreground">
              Two branchial hearts pump blood through the gills while a systemic heart moves it to the rest of the body.
              Hemocyanin carries oxygen and turns the blood blue.
            </span>
          </div>
        </HoverCardContent>
      </HoverCard>
      that works well in cold water.
    </p>
  )
}
