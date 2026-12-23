// Checks a running MCP server the way clients and strangers use it: node src/lib/mcp/check.mjs http://localhost:4200
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"

const base = process.argv[2] ?? "http://localhost:3000"
const V = "2026-07-28"
const HEADERS = { "content-type": "application/json", accept: "application/json, text/event-stream" }
const TOOLS = ["search_components", "get_component", "list_components", "get_setup", "get_design_rules"]

async function send(body, headers = {}, method = "POST") {
  const response = await fetch(`${base}/mcp`, { method, redirect: "manual", headers: { ...HEADERS, ...headers }, body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined })
  const text = await response.text()
  const data = text.match(/^data: (.*)$/m)?.[1] ?? text
  let message
  try { message = JSON.parse(data) } catch {}
  return { status: response.status, headers: response.headers, message, text }
}
// Clients from before 2026-07-28 send plain JSON-RPC. Newer ones repeat the version, method and name in headers.
const older = (method, params, headers) => send({ jsonrpc: "2.0", id: 1, method, params }, headers)
const newer = (method, params = {}, { body = V, header = body, ...headers } = {}) =>
  send(
    { jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: { "io.modelcontextprotocol/protocolVersion": body, "io.modelcontextprotocol/clientCapabilities": {} } } },
    { "mcp-protocol-version": header, "mcp-method": method, ...(params.name ? { "mcp-name": params.name } : {}), ...headers }
  )
const call = (name, args = {}) => older("tools/call", { name, arguments: args })
const textOf = ({ message }) => message.result.content[0].text

const checks = {
  async "newer clients discover the server"() {
    const { message } = await newer("server/discover")
    assert.ok(message.result.supportedVersions.includes(V))
    assert.equal(message.result._meta["io.modelcontextprotocol/serverInfo"].name, "poteto-ui")
  },
  async "older clients complete the handshake"() {
    for (const protocolVersion of ["2025-11-25", "2025-06-18", "2025-03-26"]) {
      const { message } = await older("initialize", { protocolVersion, capabilities: {}, clientInfo: { name: "check", version: "1" } })
      assert.equal(message.result.protocolVersion, protocolVersion)
      assert.match(message.result.instructions, /get_component/)
    }
    assert.equal((await send({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202)
  },
  async "both see five read only tools, cacheable for newer clients"() {
    const [a, b] = [await older("tools/list"), await newer("tools/list")]
    for (const { message } of [a, b]) {
      assert.deepEqual(message.result.tools.map((tool) => tool.name), TOOLS)
      assert.ok(message.result.tools.every((tool) => tool.annotations.readOnlyHint && tool.description.length < 700))
    }
    assert.equal(b.message.result.cacheScope, "public")
    assert.ok(b.message.result.ttlMs > 0)
  },
  async "search finds a component from a sentence"() {
    assert.match(textOf(await call("search_components", { query: "ask before the agent runs a dangerous command" })).split("\n").slice(0, 3).join(), /tool-approval|permission-request/)
    assert.doesNotMatch(textOf(await call("search_components", { query: "chat", tier: "template" })), /\[AI Elements/)
    assert.match(textOf(await call("search_components", { query: "zzqx vvkw" })), /Nothing matches/)
  },
  async "a component comes with its command, props and example"() {
    const { message } = await newer("tools/call", { name: "get_component", arguments: { name: "tool-approval" } })
    for (const part of ["shadcn@latest add", "@/components/ai/tool-approval", "## Props", "onApprove", "## Examples", "## Used by"]) assert.ok(message.result.content[0].text.includes(part), part)
    for (const name of ["@poteto/tool-approval", "ToolApproval", "Tool Approval"]) assert.match(textOf(await call("get_component", { name })), /^# Tool Approval/)
  },
  async "every listed name opens, within the output limit"() {
    const names = [...textOf(await call("list_components")).matchAll(/^- ([a-z0-9-]+)/gm)].map((match) => match[1])
    assert.ok(names.length > 150)
    let longest = 0
    for (let i = 0; i < names.length; i += 4) {
      await Promise.all(names.slice(i, i + 4).map(async (name) => {
        const reply = await call("get_component", { name })
        assert.ok(!reply.message.result.isError, name)
        longest = Math.max(longest, textOf(reply).length)
      }))
    }
    assert.ok(longest < 40_000, `longest ${longest}`)
    return `${names.length} names, longest ${longest} characters`
  },
  async "setup and design rules have their content"() {
    assert.match(textOf(await call("get_setup")), /shadcn@latest/)
    const rules = textOf(await call("get_design_rules"))
    for (const part of ["bg-wash", "Do and don't", "Accessibility"]) assert.ok(rules.includes(part), part)
  },
  async "an unknown name gets the closest real ones"() {
    const reply = await call("get_component", { name: "tool-aproval" })
    assert.equal(reply.message.result.isError, true)
    assert.match(textOf(reply), /no component named/)
    assert.match(textOf(await call("get_component", { name: "approval-card" })), /tool-approval/)
  },
  async "input that is not a catalog name is refused"() {
    for (const name of ["../../../.env", "..%2f..%2fpackage.json", "https://example.com/x", "file:///etc/passwd", "a".repeat(65), "", "x\u0000y", "$" + "{x}"]) {
      const reply = await call("get_component", { name })
      assert.equal(reply.message.result.isError, true, name)
      assert.doesNotMatch(textOf(reply), /root:|"dependencies"|node_modules|ENOENT/)
    }
    for (const name of ["__proto__", "constructor", "toString"]) assert.match(textOf(await call("get_component", { name })), /no component named/)
    for (const args of [{ query: "x".repeat(201) }, { query: "a" }, { query: 7 }, {}, { query: "chat", tier: "nope" }, { query: "chat", path: "/etc" }]) {
      assert.equal((await call("search_components", args)).message.result.isError, true, JSON.stringify(args).slice(0, 40))
    }
    assert.equal((await call("read_file", { path: "/etc/passwd" })).message.error.code, -32602)
    assert.equal((await older("resources/read", { uri: "file:///etc/passwd" })).message.error.code, -32601)
  },
  async "hostile bodies are refused"() {
    assert.equal((await send(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { pad: "x".repeat(20_000) } }))).status, 413)
    assert.equal((await send(` [${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })}]`)).status, 400)
    assert.equal((await send("{nope")).status, 400)
    assert.equal((await send("[".repeat(16_000))).status, 400)
    assert.equal((await send(`{"a":${"[".repeat(8_000)}${"]".repeat(8_000)}}`)).status, 400)
    assert.equal((await send("{}", { "content-type": "text/plain" })).status, 415)
  },
  async "a wrong protocol version is refused with the right ones"() {
    const unknown = await newer("tools/list", {}, { body: "2031-01-01" })
    assert.equal(unknown.status, 400)
    assert.equal(unknown.message.error.code, -32022)
    assert.ok(unknown.message.error.data.supported.includes(V))
    const mismatch = await newer("tools/list", {}, { header: "2031-01-01" })
    assert.deepEqual([mismatch.status, mismatch.message.error.code], [400, -32020])
    assert.equal((await older("tools/list", {}, { "mcp-protocol-version": "1999-01-01" })).status, 400)
  },
  async "only this site and localhost may call from a page"() {
    for (const origin of ["https://evil.example", "http://localhost.evil.example", "null", "not a url"]) {
      const reply = await older("tools/list", {}, { origin })
      assert.equal(reply.status, 403, origin)
      assert.equal(reply.message.result, undefined)
    }
    assert.equal((await older("tools/list", {}, { origin: "http://localhost:4200" })).status, 200)
    assert.equal((await older("tools/list")).headers.get("access-control-allow-origin"), null)
    const ask = (origin) => send(null, { origin, "access-control-request-method": "POST", "access-control-request-headers": "content-type,mcp-protocol-version" }, "OPTIONS")
    const { status, headers } = await ask("http://localhost:6274")
    assert.deepEqual([status, headers.get("access-control-allow-origin")], [204, "http://localhost:6274"])
    assert.match(headers.get("access-control-allow-headers"), /content-type.*mcp-protocol-version/)
    assert.equal((await ask("https://evil.example")).status, 403)
  },
  async "no stream stays open"() {
    const { message } = await newer("subscriptions/listen", { notifications: { toolsListChanged: true } })
    assert.ok(message.error)
    assert.equal((await send(null, { accept: "text/event-stream" }, "GET")).status, 405)
    assert.equal((await send(null, {}, "DELETE")).status, 405)
  },
  async "a browser lands on the guide"() {
    const { status, headers } = await send(null, { accept: "text/html" }, "GET")
    assert.equal(status, 307)
    assert.match(headers.get("location"), /\/docs\/mcp$/)
  },
}

// A local server reads any file on this disk. A deployed one has only the files the build traced.
const trace = (route) => new URL(`../../../.next/server/app/${route}.js.nft.json`, import.meta.url)
if (existsSync(trace("mcp/route"))) {
  checks["every source file ships with the build"] = () => {
    const read = (path) => JSON.parse(readFileSync(new URL(`../../../${path}`, import.meta.url)))
    // Foundations are in the catalog and not in the registry, so both lists count.
    const wanted = [
      ...read("registry.json").items.flatMap((item) => item.files ?? []).map((file) => file.path),
      ...readdirSync(new URL("../../catalog", import.meta.url), { withFileTypes: true }).filter((entry) => entry.isDirectory()).flatMap((entry) => read(`src/catalog/${entry.name}/meta.json`).files),
    ].filter((path) => path.startsWith("src/"))
    for (const route of ["mcp/route", "(docs)/components/[slug]/page", "md/[...path]/route"]) {
      const shipped = JSON.parse(readFileSync(trace(route))).files.map((path) => path.replace(/^(\.\.\/)+/, ""))
      assert.deepEqual([...new Set(wanted)].filter((path) => !shipped.includes(path)), [], route)
    }
    return `${new Set(wanted).size} files`
  }
}

let failed = 0
for (const [name, check] of Object.entries(checks)) {
  try {
    const note = await check()
    console.log(`ok    ${name}${note ? ` (${note})` : ""}`)
  } catch (error) {
    failed++
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 6).join(" ")}`)
  }
}
console.log(failed ? `${failed} failed` : "all passed")
process.exit(failed ? 1 : 0)
