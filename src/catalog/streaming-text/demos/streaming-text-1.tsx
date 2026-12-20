"use client"

import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY =
  "The migration is safe to run during business hours. It adds a nullable column, which Postgres records in the catalog without rewriting the table, so the lock lasts milliseconds. Backfill the values afterwards in batches of ten thousand rows."

export default function StreamingTextLoop() {
  const { text, streaming } = useSimulatedStream(REPLY, { loop: true })
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <StreamingText text={text} streaming={streaming} className="min-h-24" />
    </div>
  )
}
