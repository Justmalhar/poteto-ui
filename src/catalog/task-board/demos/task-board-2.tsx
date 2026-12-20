import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { TaskBoard } from "@/components/dashboard/task-board"
import { BOARD_TASKS } from "@/components/dashboard/task-board-data"

export default function TaskBoardCompact() {
  return (
    <DashboardPanel title="Side panel board" description="Compact cards, columns scroll sideways" className="w-full max-w-[440px]">
      <TaskBoard defaultTasks={BOARD_TASKS} defaultCompact />
    </DashboardPanel>
  )
}
