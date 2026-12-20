import { ImageResponse } from "next/og"
import type { CSSProperties } from "react"
import { catalog } from "@/catalog/generated"
import { C, OG_FONTS, OG_SIZE, OgWordmark } from "./_brand/og"

export const alt = "Poteto UI: components for AI chat interfaces"
export const size = OG_SIZE
export const contentType = "image/png"

const slab: CSSProperties = { display: "flex", background: C.card, borderRadius: 20, boxShadow: C.ring }
const bar = (width: number, height = 12, background = C.track): CSSProperties => ({ width, height, borderRadius: 999, background })

function Silhouettes() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 460 }}>
      {/* Assistant message */}
      <div style={{ ...slab, flexDirection: "column", gap: 12, padding: 24 }}>
        <div style={bar(380)} />
        <div style={bar(410)} />
        <div style={bar(250)} />
      </div>
      {/* Tool call and stat card */}
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ ...slab, flex: 1, flexDirection: "column", gap: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 10, background: C.wash }} />
            <div style={bar(96, 12, C.rule)} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={bar(150, 10)} />
            <div style={bar(110, 10)} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, background: C.ok }} />
            <div style={bar(64, 10)} />
          </div>
        </div>
        <div style={{ ...slab, flex: 1, flexDirection: "column", justifyContent: "space-between", padding: 20 }}>
          <div style={bar(80, 10)} />
          <div style={{ display: "flex", fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", color: C.ink }}>12.4k</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 40 }}>
            {[18, 26, 14, 32, 22, 40, 30].map((h, i) => (
              <div key={i} style={{ width: 18, height: h, borderRadius: 2, background: i === 5 ? C.ink : C.rule }} />
            ))}
          </div>
        </div>
      </div>
      {/* Composer */}
      <div style={{ ...slab, alignItems: "center", justifyContent: "space-between", height: 64, borderRadius: 999, padding: "0 10px 0 28px" }}>
        <div style={bar(200, 12, C.wash)} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: 999, background: C.ink }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default function Image() {
  const demos = catalog.reduce((sum, item) => sum + item.demos.length, 0)
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "space-between", padding: "0 80px", background: C.stage, fontFamily: "Plus Jakarta Sans" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 520 }}>
          <OgWordmark size={60} />
          <div style={{ display: "flex", fontSize: 34, lineHeight: 1.3, fontWeight: 500, letterSpacing: "-0.01em", color: C.ink }}>
            Components for AI chat interfaces, installed as source with the shadcn CLI.
          </div>
          <div style={{ display: "flex", gap: 24, fontSize: 22, fontWeight: 500, color: C.muted }}>
            <span>{catalog.length} components</span>
            <span>{demos} live demos</span>
          </div>
        </div>
        <Silhouettes />
      </div>
    ),
    { ...size, fonts: OG_FONTS }
  )
}
