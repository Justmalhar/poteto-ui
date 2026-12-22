import { SITE_URL } from "@/app/_brand/site"
import { pageMarkdown } from "@/components/docs/markdown"
import { PAGES } from "@/components/docs/pages"

export function generateStaticParams() {
  return PAGES.map((page) => ({ path: page.path.slice(1).split("/") }))
}

// The Markdown version of a page. next.config.ts rewrites /<path>.md to this route.
export async function GET(_request: Request, { params }: RouteContext<"/md/[...path]">) {
  const path = `/${(await params).path.join("/")}`
  const markdown = await pageMarkdown(path)
  if (!markdown) return new Response(`There is no page at ${path}. Every page is listed at ${SITE_URL}/llms.txt\n`, { status: 404 })
  return new Response(`${markdown}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Link: `<${SITE_URL}${path}>; rel="canonical"` },
  })
}
