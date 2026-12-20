import { Skeleton } from "@/components/ui/skeleton"

export default function SkeletonShapes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Skeleton className="size-10 rounded-full" />
      <Skeleton className="h-8 w-24 rounded-full" />
      <Skeleton className="size-14 rounded-sm" />
      <Skeleton className="h-20 w-32 rounded-lg" />
    </div>
  )
}
