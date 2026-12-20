import { Skeleton } from "@/components/ui/skeleton"

export default function SkeletonDefault() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2.5">
      <Skeleton className="h-3 w-full rounded-full" />
      <Skeleton className="h-3 w-11/12 rounded-full" />
      <Skeleton className="h-3 w-3/5 rounded-full" />
    </div>
  )
}
