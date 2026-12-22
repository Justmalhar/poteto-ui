import { CopyButton } from "@/components/ui/copy-button"

const ROWS = [
  { label: "Base URL", value: "https://api.marlow.example/v1" },
  { label: "Project ID", value: "proj_8Kd2vQm4Xt" },
  { label: "Request ID", value: "req_01J9ZQ7F3M5T8C" },
]

export default function CopyButtonValues() {
  return (
    <div className="flex w-full max-w-[420px] flex-col rounded-lg bg-card p-2 shadow-ring">
      <dl>
        {ROWS.map(({ label, value }) => (
          <div key={label} className="flex h-11 items-center gap-3 pr-1 pl-3">
            <dt className="w-20 shrink-0 text-ui text-muted-foreground">{label}</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-caption">{value}</code>
              <CopyButton value={value} aria-label={`Copy ${label}`} />
            </dd>
          </div>
        ))}
      </dl>
      <CopyButton variant="secondary" size="default" className="mt-2" value={ROWS.map((r) => `${r.label}: ${r.value}`).join("\n")}>
        Copy all three
      </CopyButton>
    </div>
  )
}
