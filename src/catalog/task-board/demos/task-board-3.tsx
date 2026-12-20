import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { TaskBoard } from "@/components/dashboard/task-board"

const COLUMNS = [
  { id: "queued", title: "Queued" },
  { id: "drafting", title: "Drafting" },
  { id: "shipped", title: "Shipped" },
]

export default function TaskBoardEmpty() {
  return (
    <DashboardPanel title="New sprint" description="Three custom columns, filled with quick add" className="w-full max-w-[760px]">
      <TaskBoard columns={COLUMNS} defaultTasks={[{ id: "s1", column: "queued", title: "Outline the launch post", agent: "release-notes", labels: ["content"] }]} />
    </DashboardPanel>
  )
}
