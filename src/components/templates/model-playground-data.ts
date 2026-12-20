import type { ModelOption } from "@/components/ai/model-picker"

type PlaygroundModel = ModelOption & {
  /** US dollars per million input and output tokens. */
  price: { input: number; output: number }
  /** Time to first token, in milliseconds. */
  firstToken: number
  tokensPerSecond: number
}

type PlaygroundRole = "user" | "assistant"

type RunStats = {
  inputTokens: number
  outputTokens: number
  latency: number
  cost: number
  finish: "end" | "length" | "stop"
}

type PlaygroundMessage = { id: string; role: PlaygroundRole; text: string; stats?: RunStats; model?: string }

type PlaygroundParams = {
  model: string
  temperature: number
  topP: number
  maxTokens: number
  stop: string[]
}

type PlaygroundPreset = PlaygroundParams & { id: string; name: string; system: string }

const PLAYGROUND_MODELS: PlaygroundModel[] = [
  { id: "poteto-large", name: "Poteto Large", description: "Best for reasoning and long answers", price: { input: 3, output: 15 }, firstToken: 820, tokensPerSecond: 68 },
  { id: "poteto-fast", name: "Poteto Fast", description: "Balanced speed and quality", price: { input: 0.8, output: 4 }, firstToken: 380, tokensPerSecond: 140 },
  { id: "poteto-mini", name: "Poteto Mini", description: "Lowest cost, short replies", price: { input: 0.15, output: 0.6 }, firstToken: 190, tokensPerSecond: 230 },
]

const LIMITS = {
  temperature: { min: 0, max: 2, step: 0.1 },
  topP: { min: 0, max: 1, step: 0.05 },
  maxTokens: { min: 16, max: 4096, step: 16 },
  stop: 4,
} as const

const SUPPORT_SYSTEM =
  "You are the support assistant for Field Supply Co. Be warm and brief. Confirm the order number, say what happens next and give one clear date. Never promise a refund without a person's approval."

const PRESETS: PlaygroundPreset[] = [
  { id: "support", name: "Support reply", system: SUPPORT_SYSTEM, model: "poteto-fast", temperature: 0.4, topP: 0.9, maxTokens: 512, stop: [] },
  {
    id: "extract",
    name: "JSON extractor",
    system: "Extract the order number, the problem and the date the customer needs as a JSON object with the keys order, issue and needed_by. Reply with JSON only.",
    model: "poteto-mini",
    temperature: 0,
    topP: 1,
    maxTokens: 256,
    stop: ["\\n\\n"],
  },
  {
    id: "brainstorm",
    name: "Brainstorm",
    system: "You are a product designer. Offer five distinct ideas, one line each, then pick your favorite and say why in one sentence.",
    model: "poteto-large",
    temperature: 1.2,
    topP: 0.95,
    maxTokens: 1024,
    stop: [],
  },
]

const DEFAULT_MESSAGES: PlaygroundMessage[] = [
  { id: "m1", role: "user", text: "Hi, order #48213 arrived with a cracked lid on the thermos. Can I get a replacement before Friday? It's a gift." },
]

const REPLIES: Record<string, { match: RegExp; text: Record<string, string> }> = {
  json: {
    match: /json/i,
    text: {
      "poteto-large": '{"order": "48213", "issue": "Thermos arrived with a cracked lid", "needed_by": "Friday"}\n\nThe customer wants a replacement, not a refund.',
      "poteto-fast": '{"order": "48213", "issue": "cracked thermos lid", "needed_by": "Friday"}\n\nDone.',
      "poteto-mini": '{"order": "48213", "issue": "cracked lid", "needed_by": "Friday"}',
    },
  },
  ideas: {
    match: /ideas|designer/i,
    text: {
      "poteto-large":
        "1. A gift mode that hides prices on the packing slip.\n2. A photo check at packing so cracked items never ship.\n3. A one tap replacement link in the delivery email.\n4. A Friday guarantee badge on items that ship the same day.\n5. A short note card the buyer can write at checkout.\n\nMy favorite is the one tap replacement link, because it turns a bad moment into the fastest part of the order.",
      "poteto-fast":
        "1. Gift mode packing slips.\n2. Photo check before shipping.\n3. One tap replacements.\n4. Same day ship badge.\n5. Handwritten note cards.\n\nI'd pick one tap replacements: it fixes the problem people feel most.",
      "poteto-mini": "1. Gift slips. 2. Photo checks. 3. Fast replacements. 4. Ship badges. 5. Note cards. Pick: fast replacements.",
    },
  },
  support: {
    match: /./,
    text: {
      "poteto-large":
        "I'm sorry the lid arrived cracked, especially on a gift. I've found order #48213 and set up a free replacement thermos.\n\nIt ships today by express, so it arrives Thursday, Dec 24, a day before you need it. You don't need to send the damaged one back.\n\nIs the shipping address on the order still right?",
      "poteto-fast":
        "Sorry about the cracked lid! I've set up a free replacement for order #48213. It ships express today and arrives Thursday, Dec 24, ahead of Friday. No need to return the damaged one.",
      "poteto-mini": "Sorry about that. A replacement for #48213 ships today and arrives Thursday, Dec 24. No return needed.",
    },
  },
}

/** Stop sequences are typed with visible escapes, so a chip reads \\n rather than a blank line. */
const unescapeStop = (s: string) => s.replaceAll("\\n", "\n").replaceAll("\\t", "\t")

const estimateTokens = (text: string) => Math.max(1, Math.ceil(text.length / 4))

/** The playground has no model behind it: the reply comes from a script, then max tokens and stop sequences cut it like a real API would. */
function scriptedReply(model: string, system: string, messages: PlaygroundMessage[], params: Omit<PlaygroundParams, "model">) {
  const prompt = `${system}\n${messages.map((m) => m.text).join("\n")}`
  const script = Object.values(REPLIES).find((r) => r.match.test(system)) ?? REPLIES.support
  let text = script.text[model] ?? script.text["poteto-fast"]
  let finish: RunStats["finish"] = "end"
  const stopAt = params.stop.map((s) => text.indexOf(unescapeStop(s))).filter((i) => i >= 0)
  if (stopAt.length) {
    text = text.slice(0, Math.min(...stopAt))
    finish = "stop"
  }
  if (estimateTokens(text) > params.maxTokens) {
    text = text.slice(0, params.maxTokens * 4).replace(/\s+\S*$/, "")
    finish = "length"
  }
  const spec = PLAYGROUND_MODELS.find((m) => m.id === model) ?? PLAYGROUND_MODELS[0]
  const inputTokens = estimateTokens(prompt)
  const outputTokens = estimateTokens(text)
  const stats: RunStats = {
    inputTokens,
    outputTokens,
    latency: Math.round(spec.firstToken + (outputTokens / spec.tokensPerSecond) * 1000),
    cost: (inputTokens * spec.price.input + outputTokens * spec.price.output) / 1_000_000,
    finish,
  }
  return { text, stats }
}

type RequestShape = PlaygroundParams & { system: string; messages: PlaygroundMessage[] }

function requestBody({ model, temperature, topP, maxTokens, stop, system, messages }: RequestShape) {
  return {
    model,
    max_tokens: maxTokens,
    temperature,
    top_p: topP,
    ...(stop.length ? { stop: stop.map(unescapeStop) } : {}),
    system,
    messages: messages.filter((m) => m.text.trim()).map((m) => ({ role: m.role, content: m.text })),
  }
}

const indent = (text: string, spaces: number) => text.replaceAll("\n", `\n${" ".repeat(spaces)}`)

/** The current request as curl, TypeScript and Python, so it can be pasted straight into a project. */
function requestCode(request: RequestShape) {
  const json = JSON.stringify(requestBody(request), null, 2)
  const py = json.replace(/: true/g, ": True").replace(/: false/g, ": False").replace(/: null/g, ": None")
  return {
    curl: `curl https://api.example.com/v1/messages \\\n  -H "Authorization: Bearer $API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d @- <<'JSON'\n${json}\nJSON`,
    typescript: `const response = await fetch("https://api.example.com/v1/messages", {\n  method: "POST",\n  headers: {\n    Authorization: \`Bearer \${process.env.API_KEY}\`,\n    "Content-Type": "application/json",\n  },\n  body: JSON.stringify(${indent(json, 2)}),\n})\n\nconst message = await response.json()\nconsole.log(message.content)`,
    python: `import os\nimport requests\n\nresponse = requests.post(\n    "https://api.example.com/v1/messages",\n    headers={"Authorization": f"Bearer {os.environ['API_KEY']}"},\n    json=${indent(py, 4)},\n)\n\nprint(response.json()["content"])`,
  }
}

export { DEFAULT_MESSAGES, LIMITS, PLAYGROUND_MODELS, PRESETS, SUPPORT_SYSTEM, estimateTokens, requestCode, scriptedReply }
export type { PlaygroundMessage, PlaygroundModel, PlaygroundParams, PlaygroundPreset, PlaygroundRole, RequestShape, RunStats }
