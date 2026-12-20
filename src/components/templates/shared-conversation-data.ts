import type { Source } from "@/components/ai/sources"

type SharedTurn =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; markdown: string; model: string; sources?: Source[] }

type SharedConversationData = {
  title: string
  sharedBy: { name: string; initials: string }
  /** Written as a fixed string so the page renders the same on any day and in any locale. */
  date: string
  link: string
  turns: SharedTurn[]
}

const SHARED_CONVERSATION: SharedConversationData = {
  title: "Rate limiting an Express API with Redis",
  sharedBy: { name: "Priya Raman", initials: "PR" },
  date: "14 March 2026",
  link: "https://poteto.chat/share/7f3c2a",
  turns: [
    {
      id: "s1",
      role: "user",
      text: "Our public Express API needs a limit of 100 requests per minute per API key. We already run Redis and deploy four instances behind a load balancer. What is the simplest approach that holds up?",
    },
    {
      id: "s2",
      role: "assistant",
      model: "Poteto Large",
      markdown: `Because you run four instances, the counter has to live somewhere they all share, and Redis is the right place. In-memory limiters would give each instance its own budget, so a key could make **400** requests a minute.

The simplest scheme that holds up is a **fixed window** counter:

1. Build a key from the API key and the current minute, such as \`rl:abc123:28401733\`.
2. \`INCR\` it. Redis returns the new count atomically, so concurrent requests never race.
3. On the first hit, set a 60 second expiry so old windows clean themselves up.
4. Reject with \`429\` once the count passes the limit.

\`\`\`ts
import type { NextFunction, Request, Response } from "express"
import { redis } from "./redis"

const LIMIT = 100
const WINDOW_S = 60

export async function rateLimit(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.header("x-api-key") ?? "anonymous"
  const window = Math.floor(Date.now() / 1000 / WINDOW_S)
  const key = \`rl:\${apiKey}:\${window}\`

  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, WINDOW_S)

  res.setHeader("RateLimit-Limit", LIMIT)
  res.setHeader("RateLimit-Remaining", Math.max(LIMIT - count, 0))
  if (count > LIMIT) return res.status(429).json({ error: "rate_limited" })
  next()
}
\`\`\`

A fixed window allows a burst of up to 200 requests across a minute boundary. If that matters, switch to a **sliding window** with a sorted set later; the middleware shape stays the same.`,
      sources: [
        {
          url: "https://redis.io/docs/latest/commands/incr/",
          title: "INCR",
          description: "Increments the number stored at key by one. The pattern section describes a rate limiter built on INCR and EXPIRE.",
        },
        {
          url: "https://expressjs.com/en/guide/writing-middleware.html",
          title: "Writing middleware for use in Express apps",
          description: "Middleware functions have access to the request object, the response object and the next function.",
        },
        {
          url: "https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/",
          title: "RateLimit header fields for HTTP",
          description: "Defines RateLimit fields that servers can use to tell clients about the quota they have left.",
        },
      ],
    },
    {
      id: "s3",
      role: "user",
      text: "How should a client know when it can try again?",
    },
    {
      id: "s4",
      role: "assistant",
      model: "Poteto Large",
      markdown: `Send a \`Retry-After\` header with every \`429\`. It holds the number of seconds until the current window ends, which you already know from the window math:

| Header | Example | Meaning |
|---|---|---|
| \`Retry-After\` | \`23\` | Seconds to wait before retrying |
| \`RateLimit-Limit\` | \`100\` | Requests allowed per window |
| \`RateLimit-Remaining\` | \`0\` | Requests left in this window |

Well behaved clients read \`Retry-After\` and sleep for that long. Your docs should also ask for **jitter**: wait the given time plus a random second or two, so a thousand clients do not all retry on the same tick.`,
      sources: [
        {
          url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429",
          title: "429 Too Many Requests",
          description: "The user has sent too many requests in a given amount of time. A Retry-After header might be included.",
        },
        {
          url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After",
          title: "Retry-After header",
          description: "Indicates how long the user agent should wait before making a follow-up request.",
        },
      ],
    },
  ],
}

export { SHARED_CONVERSATION }
export type { SharedConversationData, SharedTurn }
