import { Switch } from "@/components/ui/switch"

export default function SwitchSizes() {
  return (
    <div className="flex items-center gap-4 rounded-lg bg-card p-5">
      <Switch size="sm" defaultChecked aria-label="Small switch" />
      <Switch defaultChecked aria-label="Default switch" />
    </div>
  )
}
