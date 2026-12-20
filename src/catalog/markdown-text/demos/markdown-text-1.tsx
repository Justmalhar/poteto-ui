"use client"

import { MarkdownText } from "@/components/ai/markdown-text"
import { useSimulatedStream } from "@/components/ai/streaming-text"

const ANSWER = `## Debouncing the search box

Wrap the handler so it only fires after the user **stops typing**. Two things matter:

- Keep the timer in a \`ref\` so re-renders do not reset it
- Clear it on unmount, or a late call will set state on a dead component

\`\`\`tsx
function useDebounced<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
\`\`\`

Then pass \`useDebounced(query)\` to your fetch instead of \`query\`.`

export default function MarkdownTextStreaming() {
  const { text, streaming } = useSimulatedStream(ANSWER, { loop: true, loopDelay: 3200, interval: 60 })
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <MarkdownText text={text} streaming={streaming} className="min-h-96" />
    </div>
  )
}
