import type { TerminalLine } from "@/components/ai/terminal-block"

type QuickstartLanguage = {
  id: string
  label: string
  install: string
  filename: string
  /** The grammar that colours the code. */
  highlight: string
  /** What the terminal shows as the command. */
  command: string
  code: string
  /** First and last line, from 1, that send the request and that read the answer. */
  request: [number, number]
  stream: [number, number]
}

type QuickstartOutcome = {
  id: string
  label: string
  /** Shown beside the error when this outcome fails. */
  fix?: { title: string; description: string; command?: string }
}

type QuickstartEvent =
  | { type: "log"; line: TerminalLine }
  | { type: "text"; text: string }
  | { type: "done"; seconds?: number }
  | { type: "error"; seconds?: number }

type QuickstartRequest = { language: QuickstartLanguage; outcome: QuickstartOutcome }
type QuickstartRunner = (request: QuickstartRequest, signal: AbortSignal) => AsyncIterable<QuickstartEvent>

const PROMPT = "Why does my page jump?"
const ANSWER = "Your images have no size, so text moves when they arrive. Give every image a width and a height, so the page keeps their space."

const QUICKSTART_LANGUAGES: QuickstartLanguage[] = [
  {
    id: "typescript",
    label: "TypeScript",
    install: "bun add openai",
    filename: "quickstart.ts",
    highlight: "typescript",
    command: "bun quickstart.ts",
    code: `import OpenAI from "openai"

const client = new OpenAI({
  baseURL: "https://api.poteto.example/v1",
  apiKey: process.env.POTETO_API_KEY,
})

const stream = await client.chat.completions.create({
  model: "poteto-1",
  messages: [{ role: "user", content: "${PROMPT}" }],
  stream: true,
})

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content ?? "")
}`,
    request: [8, 12],
    stream: [14, 16],
  },
  {
    id: "python",
    label: "Python",
    install: "uv add openai",
    filename: "quickstart.py",
    highlight: "python",
    command: "uv run quickstart.py",
    code: `import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.poteto.example/v1",
    api_key=os.environ["POTETO_API_KEY"],
)

stream = client.chat.completions.create(
    model="poteto-1",
    messages=[{"role": "user", "content": "${PROMPT}"}],
    stream=True,
)

for chunk in stream:
    print(chunk.choices[0].delta.content or "", end="")`,
    request: [9, 13],
    stream: [15, 16],
  },
  {
    id: "curl",
    label: "curl",
    install: "export POTETO_API_KEY=your-key",
    filename: "quickstart.sh",
    highlight: "bash",
    command: "sh quickstart.sh",
    code: `curl --no-buffer https://api.poteto.example/v1/chat/completions \\
  -H "Authorization: Bearer $POTETO_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "poteto-1",
    "messages": [
      { "role": "user", "content": "${PROMPT}" }
    ],
    "stream": true
  }'`,
    request: [1, 10],
    stream: [9, 9],
  },
]

const QUICKSTART_OUTCOMES: QuickstartOutcome[] = [
  { id: "200", label: "Success" },
  {
    id: "401",
    label: "Bad key",
    fix: { title: "The key is missing or wrong", description: "Set the key in the shell you run from. A new terminal window does not keep it.", command: "export POTETO_API_KEY=your-key" },
  },
  {
    id: "429",
    label: "Rate limit",
    fix: { title: "Too many requests this minute", description: "Wait for the time in the retry-after header, then send it again. The SDK does this for you twice before it gives up." },
  },
]

// What a finished run leaves on screen, so the section is complete before anyone presses Run.
const SAMPLE_LOG: TerminalLine[] = ["POST /v1/chat/completions", "200 OK", "Streamed 31 tokens"]

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop)
      resolve()
    }, ms)
    signal.addEventListener("abort", stop, { once: true })
  })

// A recorded run, so the section works with no key and no server. Pass onRun to call your own.
async function* sampleRun({ outcome }: QuickstartRequest, signal: AbortSignal): AsyncGenerator<QuickstartEvent> {
  await wait(350, signal)
  yield { type: "log", line: SAMPLE_LOG[0] }
  await wait(650, signal)
  if (outcome.id === "401") {
    yield { type: "log", line: { text: "401 Unauthorized", tone: "error" } }
    yield { type: "log", line: { text: "invalid_api_key", tone: "error" } }
    yield { type: "error", seconds: 0.2 }
    return
  }
  if (outcome.id === "429") {
    yield { type: "log", line: { text: "429 Too Many Requests", tone: "error" } }
    yield { type: "log", line: { text: "retry-after: 12", tone: "error" } }
    yield { type: "error", seconds: 0.2 }
    return
  }
  yield { type: "log", line: SAMPLE_LOG[1] }
  for (const word of ANSWER.match(/\S+\s*/g) ?? []) {
    await wait(65, signal)
    yield { type: "text", text: word }
  }
  yield { type: "log", line: SAMPLE_LOG[2] }
  yield { type: "done", seconds: 1.6 }
}

export { PROMPT as QUICKSTART_PROMPT, ANSWER as QUICKSTART_ANSWER, QUICKSTART_LANGUAGES, QUICKSTART_OUTCOMES, SAMPLE_LOG, sampleRun }
export type { QuickstartEvent, QuickstartLanguage, QuickstartOutcome, QuickstartRequest, QuickstartRunner }
