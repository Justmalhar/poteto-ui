import Link from "next/link"
import { RELEASE_BADGE, type CatalogMeta } from "@/catalog/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { DemoThumbnail } from "./demo-thumbnail"

export function ShowcaseCard({ item }: { item: CatalogMeta }) {
  const first = item.demos[0]
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <div
        className={cn(
          "h-[260px] transition-colors duration-[220ms] ease-out-soft",
          item.tier === "base" ? "bg-card group-hover:bg-wash-faint" : "bg-stage group-hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]"
        )}
      >
        {first && <DemoThumbnail id={`${item.name}/${first.id}`} />}
      </div>
      <div className={cn("flex flex-col gap-1 p-5", item.tier === "base" && "shadow-[0_-1px_0_var(--border)]")}>
        <h3 className="flex items-center gap-2 text-title font-medium">
          <Link href={`/components/${item.name}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:shadow-focus">
            {item.title}
          </Link>
          {RELEASE_BADGE[item.release] && <Badge variant={RELEASE_BADGE[item.release] === "New" ? "default" : "wash"}>{RELEASE_BADGE[item.release]}</Badge>}
        </h3>
        <p className="line-clamp-2 text-ui font-normal text-muted-foreground">{item.description}</p>
      </div>
    </article>
  )
}
