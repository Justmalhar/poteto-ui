import Link from "next/link"
import { tierHref, type NavGroup } from "@/components/docs/nav"
import { cn } from "@/lib/utils"
import { COLUMN } from "./chapter"

// Every catalog item as a plain text link, grouped by tier. Phones flow the links as wrapped lines;
// from md they settle into newspaper columns so a long tier reads top to bottom.
export function ComponentIndex({ groups }: { groups: NavGroup[] }) {
  return (
    <div className={cn(COLUMN, "mt-12 flex flex-col gap-10 md:mt-16 md:gap-12")}>
      {groups.map((group) => (
        <div key={group.tier} className="flex flex-col gap-4 lg:flex-row lg:gap-8">
          <h3 className="flex shrink-0 items-baseline gap-2 lg:w-44">
            <Link href={tierHref(group.tier)} className="focus-ring rounded-xs text-title font-medium">
              {group.title}
            </Link>
            <span className="text-ui text-muted-foreground">{group.items.length}</span>
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 md:block md:columns-3 md:gap-x-6 lg:flex-1 lg:columns-4 xl:columns-5">
            {group.items.map((item) => (
              <li key={item.name} className="md:break-inside-avoid md:pb-1.5">
                <Link
                  href={`/components/${item.name}`}
                  className="focus-ring rounded-xs text-ui font-normal text-ink-64 transition-colors duration-[160ms] hover:text-foreground"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
