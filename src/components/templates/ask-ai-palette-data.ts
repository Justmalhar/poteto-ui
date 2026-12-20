import type { Source } from "@/components/ai/sources"
import type { Reply } from "@/components/templates/assistant-modal-chat"

type DocPage = { id: string; title: string; section: string; summary: string; body: string[] }

const PAGES: DocPage[] = [
  {
    id: "webhooks",
    title: "Webhooks",
    section: "Guides",
    summary: "Receive events when something changes in a workspace.",
    body: [
      "Webhooks send an HTTP POST to your endpoint each time an event happens, such as an invoice being paid or a project being archived. Each delivery carries a JSON body and a Northwind-Signature header.",
      "Respond with any 2xx status within 10 seconds to acknowledge a delivery. Anything else counts as a failure and the event is retried with exponential backoff for up to 72 hours.",
      "Verify every request by computing an HMAC SHA-256 of the raw body with your endpoint secret and comparing it to the signature header in constant time.",
    ],
  },
  {
    id: "authentication",
    title: "Authentication",
    section: "Getting started",
    summary: "Authenticate requests with API keys or OAuth tokens.",
    body: [
      "Every request needs a bearer token in the Authorization header. Server code should use a secret API key; apps acting for a user should use OAuth.",
      "Keys are scoped to one workspace and can be limited to read or write. Rotate a key from the API keys page; the old key keeps working for 24 hours.",
    ],
  },
  {
    id: "rate-limits",
    title: "Rate limits",
    section: "Reference",
    summary: "How many requests you can make, and what happens past the limit.",
    body: [
      "The API allows 100 requests per second per workspace, with bursts up to 200. Responses include RateLimit-Remaining and RateLimit-Reset headers.",
      "Past the limit you get a 429 with a Retry-After header. Back off for that many seconds before trying again.",
    ],
  },
  {
    id: "pagination",
    title: "Pagination",
    section: "Reference",
    summary: "Walk large lists with cursors.",
    body: [
      "List endpoints return up to 100 items and a next_cursor. Pass it as the cursor parameter to fetch the next page; a null cursor means you have reached the end.",
    ],
  },
  {
    id: "errors",
    title: "Errors",
    section: "Reference",
    summary: "Error codes, shapes and how to handle them.",
    body: [
      "Errors return a JSON body with a stable code, a human message and a request_id. Quote the request_id when you contact support and we can find the exact call.",
    ],
  },
  {
    id: "api-keys",
    title: "API keys",
    section: "Account",
    summary: "Create, scope and rotate keys for the workspace.",
    body: [
      "You have 3 active keys. Production backend was last used 4 minutes ago; Staging worker has not been used in 31 days and is a good candidate to revoke.",
    ],
  },
]

const RECENT_QUESTIONS = ["How do I verify a webhook signature?", "What happens when I hit the rate limit?", "How do I rotate an API key?"]

const src = (path: string, title: string, description: string, host = "docs.northwind.dev"): Source => ({ url: `https://${host}/${path}`, title, description })

const ANSWERS: { keywords: RegExp; text: string; sources: Source[] }[] = [
  {
    keywords: /webhook|signature|hmac|verify/i,
    text: "Compute an **HMAC SHA-256** of the raw request body with your endpoint secret, then compare it to the `Northwind-Signature` header in constant time.\n\n```ts\nimport { createHmac, timingSafeEqual } from \"node:crypto\"\n\nconst expected = createHmac(\"sha256\", secret).update(rawBody).digest(\"hex\")\nconst valid = timingSafeEqual(Buffer.from(expected), Buffer.from(signature))\n```\n\nUse the **raw** body, before any JSON parsing, or the bytes will not match. Reply with a 2xx within 10 seconds; failures are retried for up to 72 hours.",
    sources: [
      src("webhooks", "Webhooks", "Receive events when something changes in a workspace."),
      src("northwind/webhook-examples", "webhook-examples", "Signature checks in Node, Python and Go.", "github.com"),
      src("t/raw-body-express/812", "Raw body with Express", "Why the signature fails after express.json().", "community.northwind.dev"),
    ],
  },
  {
    keywords: /rate|limit|429|throttl/i,
    text: "You get a **429** with a `Retry-After` header once a workspace passes **100 requests per second** (bursts up to 200 are allowed).\n\n- Wait the number of seconds in `Retry-After`, then retry.\n- Watch `RateLimit-Remaining` to slow down before you hit the wall.\n- Batch writes where you can; one bulk call counts as one request.",
    sources: [
      src("rate-limits", "Rate limits", "How many requests you can make, and what happens past the limit."),
      src("v1#rate-limit-headers", "Rate limit headers", "RateLimit-Remaining and RateLimit-Reset.", "api.northwind.dev"),
    ],
  },
  {
    keywords: /key|rotate|auth|token|oauth/i,
    text: "Open **API keys** in account settings, pick the key and choose **Rotate**. You get a new secret straight away, and the old one keeps working for **24 hours** so you can deploy without downtime.\n\nIf a key may have leaked, use **Revoke** instead; it stops working immediately.",
    sources: [
      src("authentication", "Authentication", "Authenticate requests with API keys or OAuth tokens."),
      src("changelog/key-rotation", "Zero downtime key rotation", "The 24 hour grace period, explained.", "northwind.dev"),
    ],
  },
  {
    keywords: /page|cursor|list|next/i,
    text: "List endpoints return up to **100 items** and a `next_cursor`. Pass it back as `cursor` to get the next page, and stop when it comes back `null`.\n\nCursors stay valid for 24 hours, so a long export can pause and resume.",
    sources: [src("pagination", "Pagination", "Walk large lists with cursors.")],
  },
]

const FALLBACK = {
  text: "I could not find a page that answers that directly. The closest guides are **Webhooks** for event delivery and **Errors** for status codes.\n\nTry naming the endpoint or the error code, or continue in chat and I will dig further.",
  sources: [src("webhooks", "Webhooks", "Receive events when something changes in a workspace."), src("errors", "Errors", "Error codes, shapes and how to handle them.")],
}

function docsAnswer(prompt: string): Reply<Source[]> {
  const hit = ANSWERS.find((answer) => answer.keywords.test(prompt)) ?? FALLBACK
  return { text: hit.text, payload: hit.sources }
}

export { PAGES, RECENT_QUESTIONS, docsAnswer }
export type { DocPage }
