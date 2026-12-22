"use client"

import * as React from "react"
import { ChevronRightIcon, FileTextIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

type RetrievalChunk = {
  id: string
  document: string
  snippet: string
  score: number
  location?: string
}

type RetrievalChunksProps = Omit<React.ComponentProps<typeof Collapsible>, "children"> & {
  chunks: RetrievalChunk[]
  className?: string
}

function ChunkScore({ score }: { score: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, score)) * 100)
  return (
    <span className="flex shrink-0 items-center gap-2">
      <span
        role="meter"
        aria-label="Relevance"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-1 w-10 overflow-hidden rounded-full bg-track @md:w-14"
      >
        <span
          className="block h-full rounded-full bg-foreground transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="w-7 text-right text-caption text-muted-foreground tabular-nums">{(pct / 100).toFixed(2)}</span>
    </span>
  )
}

function RetrievalChunks({ chunks, className, ...props }: RetrievalChunksProps) {
  const documents = new Set(chunks.map((c) => c.document)).size
  return (
    <Collapsible data-slot="retrieval-chunks" className={cn("flex flex-col", className)} {...props}>
      <CollapsibleTrigger className="group/retrieval -mx-2 inline-flex h-8 w-fit max-w-[calc(100%+1rem)] min-w-0 items-center gap-1.5 rounded-full px-2 text-ui font-medium text-muted-foreground outline-none transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:text-foreground active:scale-[0.96] focus-visible:shadow-focus">
        <FileTextIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
        <span className="min-w-0 truncate tabular-nums">
          {chunks.length} {chunks.length === 1 ? "passage" : "passages"} from {documents}{" "}
          {documents === 1 ? "document" : "documents"}
        </span>
        <ChevronRightIcon
          aria-hidden
          className="size-3.5 shrink-0 text-ink-3 transition-transform duration-[260ms] ease-out-soft group-data-[panel-open]/retrieval:rotate-90 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className="@container flex flex-col gap-2 pt-1 pb-2">
          {chunks.map((chunk) => (
            <li key={chunk.id} className="flex flex-col gap-2 rounded-md bg-wash-faint p-3">
              <div className="flex min-w-0 items-center gap-2">
                {/* The document name gives way first: the location is what tells two passages of one file apart. */}
                <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                  <span className="truncate text-ui font-medium">{chunk.document}</span>
                  {chunk.location ? (
                    <span className="max-w-1/2 shrink-0 truncate text-caption font-medium text-muted-foreground">{chunk.location}</span>
                  ) : null}
                </span>
                <ChunkScore score={chunk.score} />
              </div>
              <blockquote className="line-clamp-3 text-ui font-normal text-muted-foreground">
                &ldquo;{chunk.snippet}&rdquo;
              </blockquote>
            </li>
          ))}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { RetrievalChunks }
export type { RetrievalChunk, RetrievalChunksProps }
