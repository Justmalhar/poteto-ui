import { cn } from "@/lib/utils"

type WordmarkStyle = "display" | "mono" | "serif" | "caps" | "rounded"
type WordmarkGlyph = "dot" | "ring" | "diamond" | "bars" | "slash"

type Wordmark = { name: string; style?: WordmarkStyle; glyph?: WordmarkGlyph }

const STYLE: Record<WordmarkStyle, string> = {
  display: "font-display text-[22px]/[28px] font-semibold tracking-[-0.03em]",
  mono: "font-mono text-[19px]/[28px] font-medium tracking-[-0.04em] lowercase",
  serif: "font-serif text-[23px]/[28px] italic tracking-[-0.01em]",
  caps: "font-sans text-[14px]/[28px] font-semibold tracking-[0.2em] uppercase -me-[0.2em]",
  rounded: "font-display text-[22px]/[28px] font-medium tracking-[-0.05em] lowercase",
}

function Glyph({ glyph }: { glyph: WordmarkGlyph }) {
  const base = "shrink-0 bg-current"
  if (glyph === "dot") return <span className={cn(base, "size-2.5 rounded-full")} />
  if (glyph === "ring") return <span className="size-[18px] shrink-0 rounded-full shadow-[inset_0_0_0_3px_currentColor]" />
  if (glyph === "diamond") return <span className={cn(base, "size-3 rotate-45 rounded-[3px]")} />
  if (glyph === "slash") return <span className={cn(base, "h-5 w-[3px] rotate-[20deg] rounded-full")} />
  return (
    <span className="flex h-4 shrink-0 items-end gap-[2px]">
      {[8, 16, 11].map((h) => (
        <span key={h} className="w-[3px] rounded-full bg-current" style={{ height: h }} />
      ))}
    </span>
  )
}

// A customer mark drawn in type, so a page never ships a third party's logo file.
function WordmarkLogo({ name, style = "display", glyph, className }: Wordmark & { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap select-none", STYLE[style], className)}>
      {glyph && <Glyph glyph={glyph} />}
      {name}
    </span>
  )
}

const WORDMARKS: Wordmark[] = [
  { name: "Northwind", style: "display", glyph: "ring" },
  { name: "lumen", style: "mono", glyph: "dot" },
  { name: "Halcyon", style: "serif" },
  { name: "Orbital", style: "caps", glyph: "diamond" },
  { name: "fieldnote", style: "rounded", glyph: "bars" },
  { name: "Kestrel", style: "display", glyph: "slash" },
  { name: "Paperplane", style: "serif" },
  { name: "Arcadia", style: "caps" },
  { name: "mintwave", style: "rounded", glyph: "dot" },
  { name: "quill", style: "mono", glyph: "slash" },
  { name: "Boreal", style: "display", glyph: "diamond" },
  { name: "Tidepool", style: "serif", glyph: "ring" },
]

export { WordmarkLogo, WORDMARKS }
export type { Wordmark, WordmarkStyle, WordmarkGlyph }
