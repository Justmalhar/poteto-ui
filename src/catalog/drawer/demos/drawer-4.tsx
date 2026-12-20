"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { CheckIcon, ChevronDownIcon } from "lucide-react"

const models = [
  { id: "large", name: "Poteto Large", hint: "Best for complex reasoning" },
  { id: "fast", name: "Poteto Fast", hint: "Quick answers, lower cost" },
  { id: "vision", name: "Poteto Vision", hint: "Reads images and charts" },
  { id: "code", name: "Poteto Code", hint: "Tuned for programming" },
]

export default function DrawerModelPicker() {
  const [open, setOpen] = React.useState(false)
  const [model, setModel] = React.useState(models[0])

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<Button variant="ghost" />}>
        {model.name}
        <ChevronDownIcon data-icon="inline-end" className="text-ink-3" />
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Choose a model</DrawerTitle>
            <DrawerDescription>Applies to your next message.</DrawerDescription>
          </DrawerHeader>
          <div role="listbox" aria-label="Models" className="flex flex-col gap-1 p-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {models.map((item) => {
              const selected = item.id === model.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setModel(item)
                    setOpen(false)
                  }}
                  className="press flex min-h-14 items-center gap-3 rounded-md px-3 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus aria-selected:bg-wash"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-label font-medium">{item.name}</span>
                    <span className="text-caption text-muted-foreground">{item.hint}</span>
                  </span>
                  {selected && <CheckIcon className="size-4 shrink-0" aria-hidden />}
                </button>
              )
            })}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
