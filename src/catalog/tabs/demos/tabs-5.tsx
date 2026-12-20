"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeIcon, EyeIcon } from "lucide-react"

export default function TabsArtifact() {
  return (
    <Tabs defaultValue="preview" className="w-full max-w-md gap-0 overflow-hidden rounded-lg bg-card shadow-ring">
      <div className="flex items-center justify-between gap-2 p-2 pl-4">
        <span className="truncate text-ui font-medium">pricing-table.tsx</span>
        <TabsList>
          <TabsTrigger value="preview" aria-label="Preview">
            <EyeIcon />
          </TabsTrigger>
          <TabsTrigger value="code" aria-label="Code">
            <CodeIcon />
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="preview" className="grid grid-cols-2 gap-2 bg-stage p-4">
        {["Starter", "Team"].map((plan, i) => (
          <div key={plan} className="flex flex-col gap-1 rounded-md bg-card p-3">
            <span className="text-caption text-muted-foreground">{plan}</span>
            <span className="text-heading font-medium">${i === 0 ? 0 : 24}</span>
          </div>
        ))}
      </TabsContent>
      <TabsContent value="code" className="bg-stage p-4">
        <pre className="overflow-x-auto font-mono text-caption leading-5">{`export function PricingTable() {
  return <Plans items={plans} />
}`}</pre>
      </TabsContent>
    </Tabs>
  )
}
