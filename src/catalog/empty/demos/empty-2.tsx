import { FolderOpenIcon, UploadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyOnCard() {
  return (
    <div className="w-full rounded-xl bg-stage p-4">
      <Empty className="bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon"><FolderOpenIcon /></EmptyMedia>
          <EmptyTitle>No project files</EmptyTitle>
          <EmptyDescription>Files you add here are available to every chat in this project.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center">
          <Button variant="secondary">
            <UploadIcon data-icon="inline-start" />
            Upload
          </Button>
          <Button variant="ghost">Connect Drive</Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
