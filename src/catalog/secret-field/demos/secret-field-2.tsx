import { SecretField } from "@/components/ui/secret-field"

export default function SecretFieldOnce() {
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-4 rounded-lg bg-card p-5 shadow-ring">
      <div>
        <p className="text-title font-medium">Save your new key</p>
        <p className="text-ui text-muted-foreground">Store it in your password manager before you leave this page.</p>
      </div>
      <SecretField
        readOnly
        copyable
        defaultRevealed
        revealFor={0}
        aria-label="New API key"
        defaultValue="nw_9fK2mQ7xT4vB1sHd"
        status="expiring"
        message="Shown only once. If you lose it, create another."
      />
    </div>
  )
}
