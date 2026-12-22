"use client"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const files = ["brand-kit.zip", "q3-revenue.csv", "interview-notes.pdf", "wireframes.fig"]

export default function DrawerDirections() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Drawer showSwipeHandle={false}>
        <DrawerTrigger render={<Button variant="outline" />}>No grabber</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="pb-6">
            <DrawerTitle>Bottom sheet without a grabber</DrawerTitle>
            <DrawerDescription>Still swipes down to close; only the grabber is hidden.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>From the right</DrawerTrigger>
        <DrawerContent>
          <div className="flex flex-1 flex-col">
            <DrawerHeader>
              <DrawerTitle>Project files</DrawerTitle>
              <DrawerDescription>Swipe right to close.</DrawerDescription>
            </DrawerHeader>
            <ul className="flex flex-col gap-1 px-2 py-3">
              {files.map((file) => (
                <li key={file} className="flex h-9 items-center rounded-sm px-3 font-mono text-caption hover:bg-wash">
                  {file}
                </li>
              ))}
            </ul>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
