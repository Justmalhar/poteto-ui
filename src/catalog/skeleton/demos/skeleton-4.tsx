import { Skeleton } from "@/components/ui/skeleton"

const widths = ["w-4/5", "w-3/5", "w-full", "w-2/3", "w-1/2"]

export default function SkeletonChatList() {
  return (
    <div className="flex w-60 flex-col gap-1 rounded-lg bg-card p-2 shadow-ring" aria-busy="true" aria-label="Loading chats">
      <p className="px-2 pb-1 text-caption text-muted-foreground">Recent</p>
      {widths.map((width, index) => (
        <div key={index} className="flex h-9 items-center px-2">
          <Skeleton className={`h-3 rounded-full ${width}`} />
        </div>
      ))}
    </div>
  )
}
