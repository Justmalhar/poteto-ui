import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { TaskBoard } from "@/components/dashboard/task-board"
import { BOARD_TASKS } from "@/components/dashboard/task-board-data"

export default function TaskBoardDefault() {
  return (
    <DashboardPanel title="Agent tasks" description="Drag a card, or focus it and press Space to move it with the arrows" className="w-full max-w-[1000px]">
      <TaskBoard defaultTasks={BOARD_TASKS} />
    </DashboardPanel>
  )
}
