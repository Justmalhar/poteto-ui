import { llmsFullText } from "@/components/docs/markdown"

export async function GET() {
  return new Response(`${await llmsFullText()}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
