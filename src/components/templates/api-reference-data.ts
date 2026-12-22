type ApiMethod = "GET" | "POST" | "DELETE"
type ApiValue = string | number | boolean

type ApiParam = {
  name: string
  /** Where it travels. Path parameters fill the {name} in the path. */
  in?: "body" | "path" | "query"
  type: "string" | "number" | "boolean"
  required?: boolean
  description: string
  options?: string[]
  multiline?: boolean
  /** Fills the form. */
  sample?: ApiValue
  /** Shown as "0.7 if you leave it out". */
  fallback?: string
}

type ApiError = { status: number; code: string; meaning: string; fix: string }

type ApiEndpoint = {
  id: string
  group: string
  method: ApiMethod
  path: string
  title: string
  description: string
  params: ApiParam[]
  errors: ApiError[]
  /** The names of the events, for an endpoint that can stream. */
  events?: { name: string; description: string }[]
  response: unknown
  deprecated?: { until: string; reason: string; replacement?: { id: string; label: string } }
}

/** What the server sends back, in order. at is milliseconds since the request left. */
type ApiReply =
  | { type: "status"; status: number; at: number }
  | { type: "event"; name: string; data: Record<string, unknown>; at: number }
  | { type: "body"; body: unknown; at: number }
  | { type: "error"; code: string; message: string; param?: string; requestId?: string; at: number }
  | { type: "done"; at: number }

type ApiRequest = { endpoint: ApiEndpoint; apiKey: string; path: string; body: Record<string, ApiValue> }
type ApiSender = (request: ApiRequest, signal: AbortSignal) => AsyncIterable<ApiReply>

const BASE_URL = "https://api.russet.example"
const KEY_VARIABLE = "RUSSET_API_KEY"
const TEST_KEY = "rs-test-4f7a19c2e8b04d6d"

const KEY_ERROR: ApiError = { status: 401, code: "invalid_key", meaning: "The key is missing, wrong or deleted.", fix: "Copy it again from Settings, then Keys. A key is shown in full only once." }
const LIMIT_ERROR: ApiError = { status: 429, code: "rate_limited", meaning: "Too many requests in the last minute.", fix: "Wait for the seconds in the retry-after header, then send it again." }
const MISSING_ERROR: ApiError = { status: 404, code: "not_found", meaning: "Nothing has that id in this workspace.", fix: "Check that the key belongs to the workspace that made it." }

const MODEL: ApiParam = { name: "model", type: "string", required: true, description: "Which model answers.", options: ["russet-2", "russet-2-mini"], sample: "russet-2" }
const ID: ApiParam = { name: "id", in: "path", type: "string", required: true, description: "The id from the message you created.", sample: "msg_7Qd2" }

const ANSWER_PARTS = ["Water boils", " sooner on a mountain", " because there is", " less air pressing", " down on it.", " Pasta needs", " a few more minutes", " there."]
const ANSWER = ANSWER_PARTS.join("")

const ENDPOINTS: ApiEndpoint[] = [
  {
    id: "create-message",
    group: "Messages",
    method: "POST",
    path: "/v1/messages",
    title: "Create a message",
    description: "Send a question and get an answer. Turn on stream to show it while it is written, so nobody waits for the last word to read the first.",
    params: [
      MODEL,
      { name: "input", type: "string", required: true, multiline: true, description: "The question, as plain text. Up to 400 pages.", sample: "Why does pasta take longer on a mountain?" },
      { name: "stream", type: "boolean", description: "Send the answer in small events instead of one body.", fallback: "false", sample: true },
      { name: "max_tokens", type: "number", description: "Stops the answer after this many tokens, from 1 to 8192.", fallback: "1024", sample: 256 },
      { name: "temperature", type: "number", description: "From 0 to 1. Higher values vary the wording more.", fallback: "0.7" },
    ],
    events: [
      { name: "message.start", description: "Arrives first. Has the id of the message and the model that answers." },
      { name: "text.delta", description: "The next few words. Add each one to the end of what you have." },
      { name: "message.end", description: "Arrives last. Has the token count and why the answer stopped." },
    ],
    errors: [{ status: 400, code: "invalid_value", meaning: "One field has a value we cannot use.", fix: "Correct the field named in param, then send it again." }, KEY_ERROR, LIMIT_ERROR],
    response: { id: "msg_7Qd2", model: "russet-2", text: ANSWER, stop_reason: "end", usage: { input_tokens: 11, output_tokens: 27 } },
  },
  {
    id: "get-message",
    group: "Messages",
    method: "GET",
    path: "/v1/messages/{id}",
    title: "Get a message",
    description: "Read a message you made earlier. Messages are kept for 30 days unless you delete them.",
    params: [ID],
    errors: [KEY_ERROR, MISSING_ERROR],
    response: { id: "msg_7Qd2", model: "russet-2", text: ANSWER, created: "2026-12-14T09:12:40Z" },
  },
  {
    id: "delete-message",
    group: "Messages",
    method: "DELETE",
    path: "/v1/messages/{id}",
    title: "Delete a message",
    description: "Removes the question and the answer at once. You cannot undo it.",
    params: [ID],
    errors: [KEY_ERROR, MISSING_ERROR],
    response: { id: "msg_7Qd2", deleted: true },
  },
  {
    id: "create-embedding",
    group: "Search",
    method: "POST",
    path: "/v1/embeddings",
    title: "Create an embedding",
    description: "Turns text into numbers, so texts that mean the same thing end up close together. Use it to search by meaning.",
    params: [
      { name: "input", type: "string", required: true, multiline: true, description: "The text to turn into numbers. Up to 8,000 tokens.", sample: "Cast iron pan, 28 cm" },
      { name: "dimensions", type: "number", description: "How many numbers you get. Fewer are cheaper to store and a little less exact.", fallback: "1024", sample: 256 },
    ],
    errors: [KEY_ERROR, LIMIT_ERROR],
    response: { dimensions: 256, embedding: [0.0182, -0.0417, 0.0093, 0.0621], truncated: "252 more", usage: { input_tokens: 8 } },
  },
  {
    id: "list-models",
    group: "Models",
    method: "GET",
    path: "/v1/models",
    title: "List models",
    description: "Every model your key can use, with the most text it reads at once.",
    params: [],
    errors: [KEY_ERROR],
    response: { models: [{ id: "russet-2", context: 400000 }, { id: "russet-2-mini", context: 128000 }] },
  },
  {
    id: "complete",
    group: "Older",
    method: "POST",
    path: "/v1/complete",
    title: "Complete a text",
    description: "Continues a text from where it stops. New work should use messages, which gives the same answers and can stream.",
    params: [
      { ...MODEL, options: ["russet-1"], sample: "russet-1" },
      { name: "prompt", type: "string", required: true, multiline: true, description: "The text to continue.", sample: "The three rules of a good kitchen are" },
    ],
    errors: [KEY_ERROR, LIMIT_ERROR],
    response: { text: " clean as you go, taste often, and keep your knives sharp." },
    deprecated: { until: "March 31, 2027", reason: "Requests fail after that day.", replacement: { id: "create-message", label: "Create a message" } },
  },
]

/** A finished streamed answer, so the page explains itself before anyone sends a request. */
const RECORDED: ApiReply[] = [
  { type: "status", status: 200, at: 180 },
  { type: "event", name: "message.start", data: { id: "msg_7Qd2", model: "russet-2" }, at: 420 },
  ...ANSWER_PARTS.map((text, index): ApiReply => ({ type: "event", name: "text.delta", data: { text }, at: 480 + index * 130 })),
  { type: "event", name: "message.end", data: { stop_reason: "end", usage: { input_tokens: 11, output_tokens: 27 } }, at: 1520 },
  { type: "done", at: 1530 },
]

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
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

const fail = (status: number, at: number, code: string, message: string, param?: string): ApiReply[] => [
  { type: "status", status, at },
  { type: "error", code, message, param, requestId: "req_9xK41c", at },
]

function answer({ endpoint, apiKey, body }: ApiRequest): ApiReply[] {
  if (apiKey !== TEST_KEY) return fail(401, 140, "invalid_key", "This key does not exist.")
  const { temperature, max_tokens: max } = body
  if (typeof temperature === "number" && (temperature < 0 || temperature > 1)) return fail(400, 160, "invalid_value", "temperature must be from 0 to 1.", "temperature")
  if (typeof max === "number" && (max < 1 || max > 8192)) return fail(400, 160, "invalid_value", "max_tokens must be from 1 to 8192.", "max_tokens")
  if (body.stream) return RECORDED
  const at = endpoint.id === "create-message" ? 1510 : 240
  return [{ type: "status", status: 200, at }, { type: "body", body: endpoint.response, at }, { type: "done", at }]
}

/** Plays a recorded reply at its own pace, so the page works with no server. Pass onSend to call yours. */
async function* sampleSend(request: ApiRequest, signal: AbortSignal): AsyncGenerator<ApiReply> {
  let now = 0
  for (const reply of answer(request)) {
    await wait(reply.at - now, signal)
    now = reply.at
    yield reply
  }
}

export { BASE_URL, ENDPOINTS, KEY_VARIABLE, RECORDED, TEST_KEY, sampleSend }
export type { ApiEndpoint, ApiError, ApiMethod, ApiParam, ApiReply, ApiRequest, ApiSender, ApiValue }
