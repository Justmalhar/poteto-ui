import * as React from "react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Favicon, domainOf } from "@/components/ai/sources"

type LinkPreviewProps = Omit<React.ComponentProps<"a">, "href" | "title"> & {
  url: string
  title?: string
  description?: string
  image?: string
  loading?: boolean
}

// `image` is any CSS background (a url() or a gradient), painted as a cover so the card never waits on layout.
function LinkPreview({ url, title, description, image, loading = false, className, ...props }: LinkPreviewProps) {
  const domain = domainOf(url)
  return (
    <a
      data-slot="link-preview"
      data-loading={loading || undefined}
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-busy={loading || undefined}
      className={cn(
        "group/link-preview @container/link-preview block w-full max-w-md overflow-hidden rounded-lg bg-card text-card-foreground shadow-ring outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-faint active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:shadow-focus",
        className
      )}
      {...props}
    >
      <span className="flex flex-col @sm/link-preview:flex-row">
        {image !== undefined ? (
          loading ? (
            <Skeleton className="aspect-[1.91/1] w-full shrink-0 rounded-none @sm/link-preview:aspect-auto @sm/link-preview:w-36" />
          ) : (
            <span
              aria-hidden
              className="aspect-[1.91/1] w-full shrink-0 bg-wash bg-cover bg-center @sm/link-preview:aspect-auto @sm/link-preview:w-36"
              style={{ backgroundImage: image }}
            />
          )
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-1 p-4">
          <span className="flex items-center gap-2">
            <Favicon url={url} className="size-4" />
            <span className="truncate text-caption text-muted-foreground">{domain}</span>
          </span>
          {loading ? (
            <>
              <Skeleton className="mt-1 h-4 w-3/4" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
              <span className="sr-only">Loading preview for {domain}</span>
            </>
          ) : (
            <>
              <span className="truncate text-label font-medium">{title ?? domain}</span>
              {description ? (
                <span className="line-clamp-2 text-ui font-normal text-muted-foreground">{description}</span>
              ) : null}
            </>
          )}
        </span>
      </span>
    </a>
  )
}

export { LinkPreview }
export type { LinkPreviewProps }
