import { ContextMeter } from "@/components/ai/context-meter"

export default function ContextMeterMono() {
  return (
    <ContextMeter
      mono
      readOnly
      title="Session"
      window={1000}
      kinds={[
        { id: "code", name: "Code", k: 412.8 },
        { id: "tools", name: "Tool results", k: 188.3 },
        { id: "chat", name: "Chat", k: 96.4 },
        { id: "system", name: "System", k: 18.2 },
      ]}
    />
  )
}
