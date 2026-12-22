import type { CSSProperties } from "react"
import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"
import type { Part } from "./conversation"

// A chat window whose parts separate toward the reader as the inherited --apart goes from 0 to 1.
// The 3D itself is in landing.css. The first part ends up nearest, so no layer hides the one before it.
export function ExplodedWindow({ parts }: { parts: Part[] }) {
  return (
    <div className="exploded-stage">
      <div className="exploded-window">
        <div aria-hidden className="flex h-11 shrink-0 items-center gap-2 px-4">
          <span className="size-3 rounded-full bg-wash-on" />
          <span className="size-3 rounded-full bg-wash-on" />
          <span className="size-3 rounded-full bg-wash-on" />
          <span className="mx-auto pr-13 text-caption font-medium text-muted-foreground">New York on Friday</span>
        </div>
        <div className="exploded-body">
          {parts.map((part, index) => (
            <div key={part.slug} data-part={part.slug} style={{ "--layer": parts.length - index } as CSSProperties} className="exploded-part">
              <span aria-hidden className="exploded-slab" />
              <div className="relative">{part.node}</div>
              <Link href={`/components/${part.slug}`} className="exploded-label focus-ring">
                {part.name}
                <ArrowUpRightIcon aria-hidden className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
