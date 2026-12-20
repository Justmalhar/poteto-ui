import { MarkdownText } from "@/components/ai/markdown-text"
import { StoppedRun } from "@/components/ai/stopped-run"

const PARTIAL = `Add the guard at the top of the handler:

\`\`\`ts
export async function POST(request: Request) {
  const session = await getSession(request)
  if (!session) {
    return new Response("Unauthorized", { status: 401 })`

export default function StoppedRunCode() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <StoppedRun>
        <MarkdownText text={PARTIAL} />
      </StoppedRun>
    </div>
  )
}
