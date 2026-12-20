import Link from "next/link"
import { RELEASE_BADGE } from "@/catalog/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { DemoThumbnail } from "./demo-thumbnail"
import type { NavItem } from "./nav"
import { ScreenThumbnail } from "./screen-thumbnail"

// A gallery tile: the first demo live in a well, then the title and one line. Full screens get a
// scaled desktop thumbnail at 16:10 instead of a centered demo. The whole card is one link.
export function ShowcaseCard({ item, eyebrow }: { item: NavItem; eyebrow?: string }) {
  const badge = RELEASE_BADGE[item.release]
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <div
        className={cn(
          "transition-colors duration-[220ms] ease-out-soft motion-reduce:transition-none",
          item.wide
            ? "bg-stage p-3 pb-0 group-hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]"
            : item.tier === "base"
              ? "h-[260px] bg-card group-hover:bg-wash-faint"
              : "h-[260px] bg-stage group-hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]"
        )}
      >
        {item.demo &&
          (item.wide ? (
            <ScreenThumbnail id={item.demo} fill={item.screen} className="rounded-t-md shadow-ring" />
          ) : (
            <DemoThumbnail id={item.demo} />
          ))}
      </div>
      <div className={cn("flex flex-col gap-1 p-5", (item.tier === "base" || item.wide) && "shadow-[0_-1px_0_var(--border)]")}>
        {eyebrow && <p className="text-caption text-muted-foreground">{eyebrow}</p>}
        <h3 className="flex items-center gap-2 text-title font-medium">
          <Link
            href={`/components/${item.name}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:shadow-focus"
          >
            {item.title}
          </Link>
          {badge && <Badge variant={badge === "New" ? "default" : "wash"}>{badge}</Badge>}
        </h3>
        <p className="line-clamp-2 text-ui font-normal text-muted-foreground">{item.description}</p>
      </div>
    </article>
  )
}
