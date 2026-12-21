import { CtaSection } from "@/components/sections/cta-section"

export default function CtaSectionInstall() {
  return (
    <CtaSection
      title="Put Poteto in your own product."
      description="Install a chat screen with file attachments, model selection and streaming replies."
      primaryAction={{ label: "Read the docs", href: "/docs/installation" }}
      secondaryAction={{ label: "View on GitHub", href: "https://github.com/Justmalhar/poteto-ui" }}
      install={{ slug: "chat-starter" }}
    />
  )
}
