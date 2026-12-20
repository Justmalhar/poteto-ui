import type * as React from "react"

export type ChangeKind = "new" | "improved" | "fixed"

export type Release = {
  version: string
  // ISO calendar date, read as UTC so it prints the same day everywhere.
  date: string
  title: string
  summary?: string
  changes: { kind: ChangeKind; text: string }[]
  media?: React.ReactNode
}

export const RELEASES: Release[] = [
  {
    version: "2.4",
    date: "2026-12-15",
    title: "Voice, everywhere you type",
    summary: "Talk to Poteto from the composer on web and desktop. It listens while you think, stops when you interrupt and keeps a transcript in the chat.",
    changes: [
      { kind: "new", text: "Voice mode in the composer on web and desktop" },
      { kind: "new", text: "Interrupt mid answer and Poteto stops to listen" },
      { kind: "improved", text: "Transcripts are saved with the chat and searchable" },
      { kind: "fixed", text: "Safari no longer asks for the microphone twice" },
    ],
  },
  {
    version: "2.3",
    date: "2026-11-27",
    title: "Projects remember together",
    summary: "Memory now belongs to a project as well as a person, so everyone on a shared project starts from the same facts.",
    changes: [
      { kind: "new", text: "Shared memory for Team projects" },
      { kind: "improved", text: "Review and delete memories from the project sidebar" },
      { kind: "improved", text: "Memory chips show who added each fact" },
      { kind: "fixed", text: "Pinned files stay attached after a project is renamed" },
    ],
  },
  {
    version: "2.2.1",
    date: "2026-11-12",
    title: "Faster first token",
    summary: "A routing change that cuts median time to first token by a third on Poteto Swift.",
    changes: [
      { kind: "improved", text: "Median time to first token down from 270ms to 180ms" },
      { kind: "fixed", text: "Long code blocks no longer flicker while streaming" },
      { kind: "fixed", text: "Copy keeps indentation in nested lists" },
    ],
  },
  {
    version: "2.2",
    date: "2026-10-29",
    title: "Context you can see",
    summary: "A meter above the composer shows how full the conversation is, and what is filling it, before Poteto starts to forget.",
    changes: [
      { kind: "new", text: "Context meter with a breakdown by messages, files and tools" },
      { kind: "new", text: "Compact a long chat in one press" },
      { kind: "improved", text: "Files over 50 pages are summarised before they are read" },
    ],
  },
]
