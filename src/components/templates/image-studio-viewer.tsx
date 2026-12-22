"use client"

import * as React from "react"
import { DownloadIcon, MaximizeIcon, ShuffleIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ASPECT_CLASS, STYLES, paint, type Run } from "@/components/templates/image-studio-data"

type Viewing = { run: Run; index: number }

type ImageStudioViewerProps = {
  viewing: Viewing | null
  onClose: () => void
  onVary: (viewing: Viewing) => void
  onUpscale: (viewing: Viewing) => void
  container?: React.RefObject<HTMLElement | null>
}

function ImageStudioViewer({ viewing, onClose, onVary, onUpscale, container }: ImageStudioViewerProps) {
  // Keep the last image while the dialog animates out.
  const [last, setLast] = React.useState(viewing)
  if (viewing && viewing !== last) setLast(viewing)
  const shown = viewing ?? last
  if (!shown) return null
  const { run, index } = shown
  const image = run.images[index]
  const src = paint(run.prompt, image.seed, run.style, run.aspect)
  const style = STYLES.find((s) => s.value === run.style)?.label

  return (
    <Dialog open={viewing !== null} onOpenChange={(open) => !open && onClose()}>
      {/* Important beats the dialog's own viewport max-w-md; the min() keeps the 1rem gutter on narrow screens. */}
      <DialogContent container={container} className="@container max-w-[min(56rem,calc(100%-2rem))]! gap-4 p-5 pt-14">
        <div className="grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_16rem] @2xl:gap-5">
          <div className="grid min-h-0 place-items-center overflow-hidden rounded-md bg-wash">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={run.prompt}
              className={cn("max-h-[52dvh] w-auto max-w-full object-contain @2xl:max-h-[68dvh]", ASPECT_CLASS[run.aspect])}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <DialogHeader className="gap-2">
              <DialogTitle>
                Image {index + 1} of {run.images.length}
              </DialogTitle>
              <DialogDescription className="text-label text-foreground">{run.prompt}</DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
              <dt className="text-muted-foreground">Seed</dt>
              <dd className="font-mono text-foreground tabular-nums">{image.seed}</dd>
              <dt className="text-muted-foreground">Style</dt>
              <dd className="text-foreground">{style}</dd>
              <dt className="text-muted-foreground">Aspect</dt>
              <dd className="text-foreground">{run.aspect}</dd>
              {run.kind === "upscale" && (
                <>
                  <dt className="text-muted-foreground">Size</dt>
                  <dd>
                    <Badge variant="secondary">2x</Badge>
                  </dd>
                </>
              )}
            </dl>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button
                nativeButton={false}
                render={<a href={src} download={`poteto-${image.seed}.svg`} />}
                className="flex-1 @2xl:basis-full"
              >
                <DownloadIcon aria-hidden data-icon="inline-start" />
                Download
              </Button>
              <Button variant="secondary" onClick={() => onVary(shown)} className="flex-1">
                <ShuffleIcon aria-hidden data-icon="inline-start" />
                Vary
              </Button>
              <Button variant="secondary" onClick={() => onUpscale(shown)} disabled={run.kind === "upscale"} className="flex-1">
                <MaximizeIcon aria-hidden data-icon="inline-start" />
                Upscale
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { ImageStudioViewer }
export type { Viewing }
