import Link from "next/link"
import { cn } from "@/lib/utils"

export const POTETO_MARK_PATH =
  "M3 17C2.6 10.8 9.4 3.2 18.1 2.1C25.3 1.2 30.6 5.8 30.7 13C30.9 21.3 24.6 27.1 15.9 27.1C14.4 27.1 13.1 26.9 11.9 26.6L5.1 30.1C3.7 30.8 2.5 29.9 2.9 28.4L4.5 22.4C3.6 20.7 3.1 19 3 17Z M10 15.9L11.4 11.3A2.05 2.05 0 0 1 15.4 12.4L14 17A2.05 2.05 0 0 1 10 15.9Z M18.5 14.3L19.9 9.7A2.05 2.05 0 0 1 23.9 10.8L22.5 15.4A2.05 2.05 0 0 1 18.5 14.3Z"

export function PotetoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="currentColor" className={cn("size-6 shrink-0", className)}>
      <path fillRule="evenodd" d={POTETO_MARK_PATH} />
    </svg>
  )
}

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="focus-ring flex h-10 w-fit items-center gap-2 rounded-full px-2 font-display text-heading font-semibold tracking-[-0.045em]">
      <PotetoMark className="size-8 text-signal" />
      Poteto UI
    </Link>
  )
}
