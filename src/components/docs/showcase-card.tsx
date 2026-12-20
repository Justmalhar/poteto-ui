import Link from "next/link"
import type { CatalogMeta } from "@/catalog/types"
import { cn } from "@/lib/utils"
import { Demo } from "./demo"

export function ShowcaseCard({ item }: { item: CatalogMeta }) {
  const first = item.demos[0]
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <div className={cn("flex h-[260px] items-center justify-center overflow-hidden p-6 transition-colors duration-[220ms]", item.tier === "base" ? "bg-card group-hover:bg-wash-faint" : "bg-stage group-hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]")}>
        <div className="pointer-events-none flex w-full justify-center" inert>
          {first && <Demo id={`${item.name}/${first.id}`} />}
        </div>
      </div>
      <div className={cn("flex flex-col gap-1 p-5", item.tier === "base" && "shadow-[0_-1px_0_var(--border)]")}>
        <h3 className="text-title font-medium">
          <Link href={`/components/${item.name}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {item.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-ui text-muted-foreground">{item.description}</p>
      </div>
    </article>
  )
}
