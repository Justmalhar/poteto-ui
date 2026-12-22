import Link from "next/link"
import { PotetoMark } from "@/components/templates/poteto-mark"

export { POTETO_MARK_PATH, PotetoMark } from "@/components/templates/poteto-mark"

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="focus-ring flex h-10 w-fit items-center gap-2 rounded-full px-2 font-display text-heading font-semibold tracking-[-0.045em] pointer-coarse:h-11">
      <PotetoMark className="size-8 text-signal" />
      {/* The narrowest phones keep the mark and drop the word. */}
      <span className="max-[359px]:sr-only">Poteto UI</span>
    </Link>
  )
}
