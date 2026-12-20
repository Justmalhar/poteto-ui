"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BellIcon, DatabaseIcon, SettingsIcon, UserIcon } from "lucide-react"

const sections = [
  { id: "general", label: "General", icon: SettingsIcon, body: "Theme, language and the default model for new chats." },
  { id: "personal", label: "Personalization", icon: UserIcon, body: "Custom instructions and what the assistant remembers." },
  { id: "notifications", label: "Notifications", icon: BellIcon, body: "Get pinged when a long task or deep research finishes." },
  { id: "data", label: "Data controls", icon: DatabaseIcon, body: "Export chats, manage shared links and training opt out." },
]

export default function TabsVerticalSettings() {
  return (
    <Tabs defaultValue="general" orientation="vertical" className="w-full max-w-lg gap-4 rounded-xl bg-card p-2 shadow-ring">
      <TabsList className="shrink-0">
        {sections.map(({ id, label, icon: Icon }) => (
          <TabsTrigger key={id} value={id}>
            <Icon data-icon="inline-start" />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {sections.map((section) => (
        <TabsContent key={section.id} value={section.id} className="flex flex-col gap-1 py-2 pr-2">
          <h3 className="text-title font-medium">{section.label}</h3>
          <p className="text-ui text-muted-foreground">{section.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  )
}
