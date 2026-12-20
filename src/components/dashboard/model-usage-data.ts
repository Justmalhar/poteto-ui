import type { ModelUsageItem } from "@/components/dashboard/model-usage"

export const MODEL_USAGE: ModelUsageItem[] = [
  { provider: "Anthropic", model: "Claude Sonnet 4.5", tokens: 48_200_000, cost: 289.2, requests: 21_400 },
  { provider: "Anthropic", model: "Claude Haiku 4.5", tokens: 31_600_000, cost: 50.56, requests: 38_900 },
  { provider: "Anthropic", model: "Claude Opus 4.1", tokens: 6_900_000, cost: 207, requests: 1_850 },
  { provider: "OpenAI", model: "GPT-4.1", tokens: 22_400_000, cost: 100.8, requests: 12_300 },
  { provider: "OpenAI", model: "GPT-4.1 mini", tokens: 17_800_000, cost: 14.24, requests: 26_700 },
  { provider: "Google", model: "Gemini 2.5 Pro", tokens: 12_100_000, cost: 60.5, requests: 5_200 },
  { provider: "Google", model: "Gemini 2.5 Flash", tokens: 9_300_000, cost: 5.58, requests: 14_800 },
  { provider: "Mistral", model: "Mistral Large", tokens: 4_100_000, cost: 16.4, requests: 2_900 },
  { provider: "Meta", model: "Llama 3.3 70B", tokens: 3_200_000, cost: 2.24, requests: 4_100 },
]
