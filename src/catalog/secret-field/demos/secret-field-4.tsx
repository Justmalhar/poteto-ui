import { SecretField } from "@/components/ui/secret-field"

export default function SecretFieldReveal() {
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-5">
      <SecretField copyable readOnly aria-label="Webhook secret" defaultValue="whsec_7Lk2Pn9Xa4Rd" revealFor={4000} message="Hides again after 4 seconds" />
      <SecretField disabled aria-label="Shared key" defaultValue="sk-3Hc8Qw1Zr6Yt" message="Managed by your workspace admin" />
    </div>
  )
}
