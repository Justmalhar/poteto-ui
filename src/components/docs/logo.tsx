import Link from "next/link"
import { cn } from "@/lib/utils"

// A lowercase p drawn as a potato-shaped chat bubble: the stem is the tail, the counter an eye.
// Shared with the icon routes and the Open Graph images, so keep it a plain 32 unit path.
export const POTETO_MARK_PATH =
  "M17.6 3.1C24.8 2.6 29.8 7.3 29.3 13.7C28.9 19.6 24.3 23.4 18 23.4C15.8 23.4 13.9 22.9 12.4 22V27C12.4 28.5 11.2 29.6 9.7 29.6C8.2 29.6 7 28.5 7 27V14.3C7 8.3 11.2 3.6 17.6 3.1ZM15.1 13.4a3.5 3.6 -20 1 0 7 0a3.5 3.6 -20 1 0 -7 0Z"

export function PotetoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="currentColor" className={cn("size-6 shrink-0", className)}>
      <path fillRule="evenodd" d={POTETO_MARK_PATH} />
    </svg>
  )
}

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="focus-ring flex h-9 w-fit items-center gap-1.5 rounded-full px-2 font-display text-title font-semibold">
      <PotetoMark />
      Poteto UI
    </Link>
  )
}
