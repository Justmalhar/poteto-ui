import { Input } from "@/components/ui/input"

export default function InputTypes() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <Input type="email" placeholder="you@company.com" aria-label="Email" />
      <Input type="password" defaultValue="hunter2hunter2" aria-label="Password" />
      <Input type="number" defaultValue={4096} aria-label="Max output tokens" />
      <Input type="file" aria-label="Upload a transcript" />
    </div>
  )
}
