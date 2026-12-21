"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const managers = [
  { id: "bun", command: "bunx --bun shadcn@latest add @poteto/composer" },
  { id: "pnpm", command: "pnpm dlx shadcn@latest add @poteto/composer" },
  { id: "npm", command: "npx shadcn@latest add @poteto/composer" },
  { id: "yarn", command: "yarn dlx shadcn@latest add @poteto/composer" },
]

export default function TabsLine() {
  return (
    <Tabs defaultValue="bun" className="w-full max-w-md">
      <TabsList variant="line">
        {managers.map((m) => (
          <TabsTrigger key={m.id} value={m.id}>{m.id}</TabsTrigger>
        ))}
      </TabsList>
      {managers.map((m) => (
        <TabsContent key={m.id} value={m.id}>
          <code className="block break-words rounded-md bg-wash px-4 py-3 font-mono text-caption">{m.command}</code>
        </TabsContent>
      ))}
    </Tabs>
  )
}
