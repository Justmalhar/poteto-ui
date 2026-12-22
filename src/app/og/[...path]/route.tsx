import { ImageResponse } from "next/og"
import { TIER_LABELS } from "@/catalog/types"
import { C, OG_FONTS, OG_SIZE, OgWordmark } from "@/app/_brand/og"
import { findPage, PAGES, type SitePage } from "@/components/docs/pages"

export function generateStaticParams() {
  return PAGES.map((page) => ({ path: page.path.slice(1).split("/") }))
}

const labels = (page: SitePage) => (page.kind === "item" ? [TIER_LABELS[page.item.tier].title, page.item.category] : page.kind === "guide" ? ["Docs"] : ["Library"])

// The social image of a docs page, at /og followed by the path of the page.
export async function GET(_request: Request, { params }: RouteContext<"/og/[...path]">) {
  const page = findPage(`/${(await params).path.join("/")}`)
  if (!page) return new Response("Not found", { status: 404 })
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 40, background: C.stage, fontFamily: "Plus Jakarta Sans" }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "52px 64px", borderRadius: 28, background: C.card }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <OgWordmark size={34} />
            <div style={{ display: "flex", gap: 10 }}>
              {[...new Set(labels(page))].map((label) => (
                <div key={label} style={{ display: "flex", alignItems: "center", height: 44, padding: "0 20px", borderRadius: 999, background: C.wash, fontSize: 20, fontWeight: 500, color: C.ink }}>
                  {label}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, fontWeight: 600, letterSpacing: "-0.025em", color: C.ink }}>{page.title}</div>
            <div style={{ display: "block", fontSize: 32, lineHeight: 1.35, fontWeight: 500, color: C.muted, lineClamp: 2, maxWidth: 960 }}>{page.description}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: OG_FONTS }
  )
}
