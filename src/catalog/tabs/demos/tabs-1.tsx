"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function TabsDefault() {
  return (
    <Tabs defaultValue="chats" className="w-full max-w-sm items-center">
      <TabsList>
        <TabsTrigger value="chats">Chats</TabsTrigger>
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="artifacts">Artifacts</TabsTrigger>
      </TabsList>
      <TabsContent value="chats" className="text-center text-muted-foreground">24 conversations this week.</TabsContent>
      <TabsContent value="projects" className="text-center text-muted-foreground">3 projects with shared instructions.</TabsContent>
      <TabsContent value="artifacts" className="text-center text-muted-foreground">11 documents and 4 apps you generated.</TabsContent>
    </Tabs>
  )
}
