"use client"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { InfoIcon } from "lucide-react"

const details = [
  ["Model", "Poteto Large"],
  ["Created", "Today, 09:41"],
  ["Messages", "38"],
  ["Tokens used", "41,280"],
  ["Files", "3 attached"],
]

export default function SheetDefault() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>
        <InfoIcon data-icon="inline-start" />
        Chat details
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Conversation details</SheetTitle>
          <SheetDescription>Quarterly pricing analysis</SheetDescription>
        </SheetHeader>
        <dl className="flex flex-col gap-1 px-6">
          {details.map(([label, value]) => (
            <div key={label} className="flex h-9 items-center justify-between gap-4">
              <dt className="text-ui text-muted-foreground">{label}</dt>
              <dd className="text-ui tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </SheetContent>
    </Sheet>
  )
}
