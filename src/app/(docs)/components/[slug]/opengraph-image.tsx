import { ImageResponse } from "next/og"
import { catalog } from "@/catalog/generated"
import { TIER_LABELS } from "@/catalog/types"
import { findItem } from "@/components/docs/nav"
import { C, OG_FONTS, OG_SIZE, OgWordmark } from "../../../_brand/og"

export const alt = "Poteto UI component"
export const size = OG_SIZE
export const contentType = "image/png"

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const item = findItem(slug)
  const tier = item ? TIER_LABELS[item.tier].title : "Components"
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 40, background: C.stage, fontFamily: "Plus Jakarta Sans" }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "space-between", padding: "52px 64px", borderRadius: 28, background: C.card }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <OgWordmark size={34} />
            <div style={{ display: "flex", gap: 10 }}>
              {[tier, item?.category].filter(Boolean).map((label) => (
                <div key={label} style={{ display: "flex", alignItems: "center", height: 44, padding: "0 20px", borderRadius: 999, background: C.wash, fontSize: 20, fontWeight: 500, color: C.ink }}>
                  {label}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, fontWeight: 600, letterSpacing: "-0.025em", color: C.ink }}>
              {item?.title ?? slug}
            </div>
            <div style={{ display: "block", fontSize: 32, lineHeight: 1.35, fontWeight: 500, color: C.muted, lineClamp: 2, maxWidth: 960 }}>
              {item?.description ?? "Components for AI chat interfaces."}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: OG_FONTS }
  )
}
