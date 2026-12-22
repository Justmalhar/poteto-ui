import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { catalog } from "@/catalog/generated"
import { isScreen } from "@/catalog/types"
import { Demo } from "@/components/docs/demo"
import { findItem } from "@/components/docs/nav"
import { cn } from "@/lib/utils"

type Props = PageProps<"/preview/[slug]/[demo]">

// Every demo is prerendered, so an unknown address waits for its own render and answers 404 instead of 200.
export const ensureStatic = "navigation"

export function generateStaticParams() {
  return catalog.flatMap((item) => item.demos.map((demo) => ({ slug: item.name, demo: demo.id })))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, demo } = await props.params
  const item = findItem(slug)
  const meta = item?.demos.find((entry) => entry.id === demo)
  return { ...(item && meta ? { title: `${item.title}: ${meta.title}` } : {}), robots: { index: false } }
}

export default function PreviewPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <Preview params={props.params} />
    </Suspense>
  )
}

async function Preview({ params }: { params: Props["params"] }) {
  const { slug, demo } = await params
  const item = findItem(slug)
  if (!item?.demos.some((entry) => entry.id === demo)) notFound()
  // Template demos size themselves for the docs frame; full screen they take the whole viewport.
  const fill = isScreen(item)
  return (
    <div
      className={cn(
        "flex min-h-svh items-center justify-center",
        fill
          ? "bg-background [&>div]:h-svh! [&>div]:max-w-none! [&>div]:rounded-none! [&>div]:shadow-none!"
          : cn("p-6", item.tier === "base" ? "bg-background" : "bg-stage")
      )}
    >
      <Demo id={`${slug}/${demo}`} />
    </div>
  )
}
