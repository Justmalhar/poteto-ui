import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function SkeletonCard() {
  return (
    <Card size="sm" className="w-60" role="group" aria-busy="true" aria-label="Loading source">
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="aspect-video w-full rounded-sm" />
        <Skeleton className="h-3.5 w-4/5 rounded-full" />
        <Skeleton className="h-3 w-1/3 rounded-full" />
      </CardContent>
    </Card>
  )
}
