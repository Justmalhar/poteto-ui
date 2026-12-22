import { llmsTxt } from "@/components/docs/markdown"

export function GET() {
  return new Response(`${llmsTxt()}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
