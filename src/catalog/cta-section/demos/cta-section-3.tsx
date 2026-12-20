import { CtaSection } from "@/components/sections/cta-section"

export default function CtaSectionInstall() {
  return (
    <CtaSection
      title="Put Poteto in your own product."
      description="One package gives you the chat, the tools and the approval flow. Bring your own model key."
      primaryAction={{ label: "Read the SDK docs", href: "#" }}
      secondaryAction={{ label: "View on GitHub", href: "#" }}
      install="bun add @poteto/assistant"
    />
  )
}
