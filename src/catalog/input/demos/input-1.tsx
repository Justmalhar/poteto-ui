import { Input } from "@/components/ui/input"

export default function InputDefault() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <Input placeholder="sk-ant-..." aria-label="API key" />
    </div>
  )
}
