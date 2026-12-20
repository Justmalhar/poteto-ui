"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImageIcon, MessageSquareIcon, MicIcon } from "lucide-react"

export default function TabsStates() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Tabs defaultValue="text">
        <TabsList>
          <TabsTrigger value="text">
            <MessageSquareIcon data-icon="inline-start" />
            Text
          </TabsTrigger>
          <TabsTrigger value="image">
            <ImageIcon data-icon="inline-start" />
            Image
          </TabsTrigger>
          <TabsTrigger value="voice" disabled>
            <MicIcon data-icon="inline-start" />
            Voice
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="text">
        <TabsList variant="line">
          <TabsTrigger value="text">Text</TabsTrigger>
          <TabsTrigger value="image">Image</TabsTrigger>
          <TabsTrigger value="voice" disabled>Voice</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
