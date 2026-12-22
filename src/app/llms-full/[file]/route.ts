import { tierFullText } from "@/components/docs/markdown"
import { navGroups } from "@/components/docs/nav"

export function generateStaticParams() {
  return navGroups().map((group) => ({ file: `${group.tier}.txt` }))
}

export async function GET(_request: Request, { params }: RouteContext<"/llms-full/[file]">) {
  const { file } = await params
  const text = file.endsWith(".txt") ? await tierFullText(file.slice(0, -4)) : null
  if (!text) return new Response("Not found", { status: 404 })
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
