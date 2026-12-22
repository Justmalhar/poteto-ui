import Link from "next/link"
import { navGroups } from "@/components/docs/nav"
import { SectionHead } from "./section-head"

// Every item by name, so the size of the library is visible and each page is one click from home.
export function LibraryIndex() {
  const groups = navGroups().filter((group) => group.tier !== "foundation")
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  return (
    <section aria-labelledby="library" className="bg-stage py-28 md:py-44">
      <div className="mx-auto max-w-[1408px] px-5 md:px-8">
        <SectionHead id="library" title={`${total} parts, one style.`} className="mb-14 md:mb-20">
          They share the same type, spacing and motion, so whatever you combine looks like one product.
        </SectionHead>
        <div className="flex flex-col gap-12 md:gap-16">
          {groups.map((group) => (
            <div key={group.tier} className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
              <h3 className="flex items-baseline gap-2.5 text-title font-medium lg:flex-col lg:gap-1">
                <Link href={group.href} className="focus-ring rounded-xs hover:underline">{group.title}</Link>
                <span className="text-label font-normal text-muted-foreground tabular-nums">{group.items.length}</span>
              </h3>
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5 md:gap-x-6">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <Link href={`/components/${item.name}`} className="focus-ring rounded-xs text-title/7 font-normal whitespace-nowrap text-ink-64 transition-colors duration-[160ms] ease-out-soft hover:text-foreground md:text-heading/8">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
