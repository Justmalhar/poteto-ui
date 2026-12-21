import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { POTETO_MARK_PATH } from "@/components/docs/logo"

// Shared pieces of the Open Graph images. Satori takes inline styles only, so the
// DESIGN.md tokens are spelled out here as resolved light-theme values.
export const OG_SIZE = { width: 1200, height: 630 }

export const C = {
  ink: "#17181a",
  muted: "#6f6e68",
  stage: "#f1f1f0",
  card: "#ffffff",
  wash: "#f1f1f1", // ink 6% into white
  track: "#ececec", // ink 8%
  rule: "#dadada", // ink 16%
  ink36: "#a2a2a3",
  ink76: "#4c4d4e",
  ring: "0 0 0 1px rgba(23, 24, 26, 0.08)",
  ok: "#1f9d55",
}

const dir = join(process.cwd(), "src/app/_brand")
const [medium, semibold] = await Promise.all([
  readFile(join(dir, "PlusJakartaSans-Medium.ttf")),
  readFile(join(dir, "PlusJakartaSans-SemiBold.ttf")),
])

export const OG_FONTS = [
  { name: "Plus Jakarta Sans", data: medium, weight: 500 as const, style: "normal" as const },
  { name: "Plus Jakarta Sans", data: semibold, weight: 600 as const, style: "normal" as const },
]

export function OgMark({ size, color = "#2231dd" }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill={color}>
      <path fillRule="evenodd" d={POTETO_MARK_PATH} />
    </svg>
  )
}

export function OgWordmark({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.28, fontSize: size, fontWeight: 600, letterSpacing: "-0.02em", color: C.ink }}>
      <OgMark size={size * 1.05} />
      Poteto UI
    </div>
  )
}
