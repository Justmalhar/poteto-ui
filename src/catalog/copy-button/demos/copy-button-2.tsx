import { CopyButton } from "@/components/ui/copy-button"

const LINK = "https://marlow.example/chat/7Hq2"

export default function CopyButtonVariants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <CopyButton value={LINK} variant="default" size="default">Copy link</CopyButton>
      <CopyButton value={LINK} variant="secondary">Copy link</CopyButton>
      <CopyButton value={LINK} variant="outline">Copy link</CopyButton>
      <CopyButton value={LINK}>Copy link</CopyButton>
      <CopyButton value={LINK} variant="outline" size="icon" aria-label="Copy link" />
      <CopyButton value={LINK} aria-label="Copy link" />
    </div>
  )
}
