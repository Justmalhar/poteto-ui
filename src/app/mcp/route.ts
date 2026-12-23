import { createMcpHandler, localhostAllowedOrigins, McpServer, originValidationResponse, readRequestBody } from "@modelcontextprotocol/server"
import { SITE_NAME, SITE_URL } from "@/app/_brand/site"
import { MCP_NAME, type ToolName } from "@/lib/mcp/about"
import { INSTRUCTIONS, TOOLS } from "@/lib/mcp/tools"

// A public, read-only MCP server over Streamable HTTP. It keeps no state, so every request stands alone.
// This is the only file that may import the MCP SDK.

export const maxDuration = 10

const MAX_BODY = 16 * 1024
const MAX_OUTPUT = 40_000
const LISTS = { ttlMs: 60 * 60 * 1000, cacheScope: "public" } as const

const text = (value: string, isError = false) => ({
  content: [{ type: "text" as const, text: value.length > MAX_OUTPUT ? `${value.slice(0, MAX_OUTPUT)}\n\n[Cut at ${MAX_OUTPUT} characters. The rest is on the site: ${SITE_URL}]` : value }],
  isError,
})

function createServer() {
  const server = new McpServer(
    { name: MCP_NAME, title: SITE_NAME, version: "1.0.0", websiteUrl: SITE_URL },
    { instructions: INSTRUCTIONS, capabilities: { tools: { listChanged: false } }, cacheHints: { "tools/list": LISTS, "server/discover": LISTS } }
  )
  for (const name of Object.keys(TOOLS) as ToolName[]) {
    const { title, description, input, run } = TOOLS[name]
    server.registerTool(name, { title, description, inputSchema: input, annotations: { readOnlyHint: true, openWorldHint: false } }, async (args: unknown) => {
      try {
        const result = await run(args as never)
        return typeof result === "string" ? text(result) : text(result.error, true)
      } catch (error) {
        // The message can hold a server path, so it goes to the log and not to the caller.
        console.error(`mcp ${name}`, error)
        return text(`${name} failed on the server. Try again, or read ${SITE_URL}/llms.txt`, true)
      }
    })
  }
  return server
}

// No subscriptions: nothing here changes between deploys, and an open stream would hold a function.
const handler = createMcpHandler(createServer, { maxSubscriptions: 0, maxRequestBodySize: MAX_BODY })
const ORIGINS = [new URL(SITE_URL).hostname, ...localhostAllowedOrigins()]

// Lets a page on an allowed origin, such as MCP Inspector on localhost, read the answer. Agents send no Origin.
function withCors(request: Request, response: Response) {
  const origin = request.headers.get("origin")
  if (origin) response.headers.set("access-control-allow-origin", origin)
  response.headers.append("vary", "origin")
  return response
}

export function OPTIONS(request: Request) {
  const refused = originValidationResponse(request, ORIGINS)
  if (refused) return refused
  const headers = { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id", "access-control-max-age": "86400" }
  return withCors(request, new Response(null, { status: 204, headers }))
}

export async function POST(request: Request) {
  const refused = originValidationResponse(request, ORIGINS)
  if (refused) return refused
  // The 2025-03-26 protocol let one body carry many calls, which would turn 16 KB in into megabytes out.
  const body = await readRequestBody(request.clone(), MAX_BODY)
  if (!body.tooLarge && /^\s*\[/.test(body.text)) {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Send one message per request. Batches are not supported." } }, { status: 400 })
  }
  return withCors(request, await handler.fetch(request))
}

// A person who opens the address in a browser gets the guide. A client gets the 405 the protocol asks for.
export function GET(request: Request) {
  if (request.headers.get("accept")?.includes("text/html")) return Response.redirect(`${SITE_URL}/docs/mcp`, 307)
  return handler.fetch(request)
}

export const DELETE = (request: Request) => handler.fetch(request)
