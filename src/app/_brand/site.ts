export const SITE_NAME = "Poteto UI"
export const GITHUB_URL = "https://github.com/Justmalhar/poteto-ui"
export const SITE_DESCRIPTION =
  "shadcn components for AI chat interfaces: threads, composers, tool calls, reasoning, generative cards, dashboards and full templates, on one set of tokens."

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
