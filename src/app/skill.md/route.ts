import { readSource } from "@/components/docs/highlight"

// The agent skill of the repository, at an address an agent can fetch.
export async function GET() {
  return new Response(await readSource("skills/poteto-ui/SKILL.md"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } })
}
