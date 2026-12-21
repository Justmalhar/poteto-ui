import { Skeleton } from "@/components/ui/skeleton"

export default function SkeletonReply() {
  return (
    <div className="flex w-full max-w-md gap-3" role="group" aria-busy="true" aria-label="Loading reply">
      <Skeleton className="size-6 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2.5 pt-1">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="h-3 w-full rounded-full" />
        <Skeleton className="h-3 w-full rounded-full" />
        <Skeleton className="h-3 w-4/5 rounded-full" />
        <Skeleton className="h-3 w-2/5 rounded-full" />
      </div>
    </div>
  )
}
