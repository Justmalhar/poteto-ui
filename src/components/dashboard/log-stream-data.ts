import type { LogEntry, LogLevel, LogStatus } from "@/components/dashboard/log-stream"

type SampleLogEntry = LogEntry & {
  /** Position in the seeded sequence, so details can be rebuilt from it. */
  seq: number
  input: number
  output: number
}

type ModelSpec = { id: string; min: number; max: number; inRate: number; outRate: number }

const MODELS: ModelSpec[] = [
  { id: "large", min: 1600, max: 6800, inRate: 15, outRate: 75 },
  { id: "medium", min: 650, max: 2600, inRate: 3, outRate: 15 },
  { id: "small", min: 220, max: 900, inRate: 0.8, outRate: 4 },
  { id: "embed", min: 40, max: 180, inRate: 0.1, outRate: 0 },
]

const MESSAGES: Record<LogLevel, string[]> = {
  info: ["Completed", "Completed", "Completed, streamed"],
  warn: ["Slow response, over the p95 target", "Stopped at max_tokens"],
  error: ["Upstream model timed out after 30s", "Internal error while decoding the response"],
}

// A deterministic value in [0, 1) per entry and salt, so the sequence is the same on every render and every day.
const rand = (n: number, salt: number) => {
  const x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}
const between = (n: number, salt: number, min: number, max: number) => Math.round(min + rand(n, salt) * (max - min))
const pad = (v: number, size = 2) => String(v).padStart(size, "0")

/** 14:00:00.000 UTC plus `ms`, written as a fixed clock string. */
function clock(ms: number) {
  const total = 14 * 3_600_000 + ms
  return `${pad(Math.floor(total / 3_600_000) % 24)}:${pad(Math.floor(total / 60_000) % 60)}:${pad(Math.floor(total / 1000) % 60)}.${pad(total % 1000, 3)}`
}

/** Minute label for a histogram bucket, counted from 14:00 UTC. */
function minuteLabel(bucket: number) {
  return `${pad(14 + Math.floor(bucket / 60))}:${pad(bucket % 60)}`
}

/** The nth request of the seeded sample: an outage around 14:31 and a rate-limit burst around 14:47. */
function makeLogEntry(n: number): SampleLogEntry {
  const u = n * 6000
  // Two slow waves warp the even schedule so traffic swells and dips; the warp stays monotonic.
  const offset = Math.round(u + 85_944 * Math.sin((2 * Math.PI * u) / 1_200_000) + 20_054 * Math.sin((2 * Math.PI * u) / 420_000)) + between(n, 1, 0, 900)
  const minute = Math.floor(offset / 60_000)
  const limitedChance = minute >= 45 && minute <= 49 ? 0.5 : 0.03
  const failedChance = minute >= 30 && minute <= 32 ? 0.3 : 0.012
  const roll = rand(n, 4)
  const status: LogStatus = roll < failedChance ? 500 : roll < failedChance + limitedChance ? 429 : 200

  const pick = rand(n, 2)
  const model = MODELS[pick < 0.3 ? 0 : pick < 0.65 ? 1 : pick < 0.9 ? 2 : 3]
  const embed = model.id === "embed"
  const routePick = rand(n, 3)
  const route = embed ? "/v1/embeddings" : routePick < 0.74 ? "/v1/messages" : routePick < 0.9 ? "/v1/responses" : "/v1/batches"

  const input = status === 429 ? 0 : embed ? between(n, 5, 180, 2400) : between(n, 5, 380, 6200)
  const output = status !== 200 || embed ? 0 : between(n, 6, 40, 1300)
  const timeout = status === 500 && rand(n, 8) < 0.6
  const latency =
    status === 429 ? between(n, 7, 8, 32) : timeout ? 30_000 + between(n, 7, 0, 40) : status === 500 ? between(n, 7, 380, 2100) : between(n, 7, model.min, model.max)
  const slow = status === 200 && latency > model.min + (model.max - model.min) * 0.88
  const capped = status === 200 && !embed && output > 1240
  const level: LogLevel = status === 500 ? "error" : status === 429 || slow || capped ? "warn" : "info"
  const message =
    status === 429
      ? "Rate limit exceeded for this key, retry after 2s"
      : status === 500
        ? MESSAGES.error[timeout ? 0 : 1]
        : capped
          ? MESSAGES.warn[1]
          : slow
            ? MESSAGES.warn[0]
            : MESSAGES.info[n % 3]

  return {
    id: `req_${(n * 7919 + 104_729).toString(36)}${between(n, 9, 1000, 9999).toString(36)}`,
    seq: n,
    time: clock(offset),
    bucket: minute,
    status,
    level,
    method: route === "/v1/batches" && rand(n, 10) < 0.4 ? "GET" : "POST",
    route,
    model: model.id,
    latency,
    tokens: input + output,
    input,
    output,
    cost: (input * model.inRate + output * model.outRate) / 1_000_000,
    message,
  }
}

const SEED_SIZE = 600

/** One hour of seeded traffic, newest first. */
const LOG_SEED: SampleLogEntry[] = Array.from({ length: SEED_SIZE }, (_, i) => makeLogEntry(SEED_SIZE - 1 - i))

/** Only the minutes before the outage, for a calm stream. */
const LOG_SEED_QUIET: SampleLogEntry[] = LOG_SEED.filter((e) => e.bucket < 28)

const LOG_MODELS = MODELS.map((m) => m.id)

export { LOG_MODELS, LOG_SEED, LOG_SEED_QUIET, SEED_SIZE, makeLogEntry, minuteLabel }
export type { SampleLogEntry }
