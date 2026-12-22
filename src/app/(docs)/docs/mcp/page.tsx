import type { Metadata } from "next"
import type { ReactNode } from "react"
import { buttonVariants } from "@/components/ui/button"
import { DocsCodeBlock } from "@/components/docs/code-block"
import { Code, DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"
import { highlight } from "@/components/docs/highlight"
import { MCP_NAME, MCP_URL, TOOL_SUMMARIES } from "@/lib/mcp/about"

export const metadata: Metadata = {
  title: "MCP server for coding agents",
  description:
    "Connect Claude Code, Cursor, VS Code, Codex or Claude to Poteto UI with one address. Your agent searches the components, reads their props and installs them.",
  alternates: { canonical: "/docs/mcp" },
}

const HTTP = { type: "http", url: MCP_URL }
const json = (value: unknown) => JSON.stringify(value, null, 2)

// Each format is the one the client documents. Cursor takes the bare server object as base64, VS Code takes JSON
// with the name inside, and its https wrapper needs that link encoded a second time.
const CURSOR_LINK = `cursor://anysphere.cursor-deeplink/mcp/install?name=${MCP_NAME}&config=${encodeURIComponent(Buffer.from(JSON.stringify({ url: MCP_URL })).toString("base64"))}`
const VSCODE_LINK = `https://vscode.dev/redirect?url=${encodeURIComponent(`vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: MCP_NAME, ...HTTP }))}`)}`
const CLAUDE_LINK = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${MCP_NAME}&connectorUrl=${encodeURIComponent(MCP_URL)}`

const CLIENTS = [
  { id: "claude-code", title: "Claude Code" },
  { id: "cursor", title: "Cursor" },
  { id: "vs-code", title: "VS Code" },
  { id: "codex", title: "Codex" },
  { id: "claude-desktop", title: "Claude Desktop" },
]

const PROMPTS = [
  "Add a chat screen to this app with Poteto UI. I want to approve a tool call before it runs.",
  "Build a usage page with Poteto UI: spend by model, tokens over time and a table of recent runs.",
  "Replace the prompt box on this page with the Poteto composer. Add file attachments and a model picker.",
]

function Client({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="flex scroll-mt-20 flex-col gap-3">
      <h3 className="text-title font-medium">{CLIENTS.find((client) => client.id === id)?.title}</h3>
      {children}
    </div>
  )
}

function AddLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={buttonVariants({ variant: "outline", className: "self-start" })}>
      {children}
    </a>
  )
}

export default async function McpPage() {
  const prompts = await Promise.all(PROMPTS.map(async (code) => ({ code, html: await highlight(code, "text") })))

  return (
    <DocsArticle
      toc={[
        { id: "connect", title: "Connect your agent" },
        ...CLIENTS.map((client) => ({ ...client, depth: 1 })),
        { id: "check", title: "Check the connection" },
        { id: "prompts", title: "Prompts to try" },
        { id: "tools", title: "Tools" },
        { id: "access", title: "What the server sees" },
        { id: "other", title: "Without the server" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="MCP server"
        lead="Add one address to your coding agent. It can then find the right component, read its props and install it in your project. There is no account, no key and nothing to run."
      />

      <DocsSection id="connect" title="Connect your agent">
        <P>
          The server speaks Streamable HTTP and needs no sign-in. If your agent is not listed below, give it this address.
        </P>
        <Code code={MCP_URL} lang="text" label="Address" />
        <div className="mt-5 flex flex-col gap-10">
          <Client id="claude-code">
            <P>
              Run this in your shell. It adds the server to all of your projects. Leave out <InlineCode>--scope user</InlineCode> to add
              it to the current project only.
            </P>
            <Code code={`claude mcp add --transport http --scope user ${MCP_NAME} ${MCP_URL}`} lang="bash" label="Terminal" />
            <P>
              Or install the plugin, which adds the server and the Poteto skill together. This needs Claude Code 2.1.292 or later. In an
              open session, type the same line with <InlineCode>/plugin</InlineCode> in place of <InlineCode>claude plugin</InlineCode>.
            </P>
            <Code code={`claude plugin install ${MCP_NAME} --marketplace Justmalhar/poteto-ui`} lang="bash" label="Terminal" />
          </Client>
          <Client id="cursor">
            <P>
              Use the link, or save this file in your project. For all projects, save it as <InlineCode>~/.cursor/mcp.json</InlineCode>.
            </P>
            <AddLink href={CURSOR_LINK}>Add to Cursor</AddLink>
            <Code code={json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } })} lang="json" label=".cursor/mcp.json" />
          </Client>
          <Client id="vs-code">
            <P>Use the link, or save this file at the root of your workspace.</P>
            <AddLink href={VSCODE_LINK}>Add to VS Code</AddLink>
            <Code code={json({ mcpServers: { [MCP_NAME]: HTTP } })} lang="json" label=".mcp.json" />
          </Client>
          <Client id="codex">
            <P>Run this in your shell. The Codex CLI and its editor extension share the setting.</P>
            <Code code={`codex mcp add ${MCP_NAME} --url ${MCP_URL}`} lang="bash" label="Terminal" />
          </Client>
          <Client id="claude-desktop">
            <P>
              The link opens your connector settings with the name and address filled in. Confirm there, then turn the connector on from the
              plus menu in a chat. On a team plan, an owner may have to add it first.
            </P>
            <AddLink href={CLAUDE_LINK}>Add to Claude</AddLink>
          </Client>
        </div>
      </DocsSection>

      <DocsSection id="check" title="Check the connection">
        <P>
          In Claude Code or Codex, type <InlineCode>/mcp</InlineCode> to see the server and its tools. In any agent, ask which Poteto
          components handle tool approval. The agent calls <InlineCode>search_components</InlineCode> and names Tool Approval first.
        </P>
      </DocsSection>

      <DocsSection id="prompts" title="Prompts to try">
        <P>Say what you want to see. You do not need to know the names of the components.</P>
        {prompts.map(({ code, html }) => (
          <DocsCodeBlock key={code} html={html} code={code} label="Prompt" className="[&_pre]:whitespace-pre-wrap" />
        ))}
      </DocsSection>

      <DocsSection id="tools" title="Tools">
        <P>Your agent picks from five tools. They only read, so none of them can change your project.</P>
        <DocsTable
          head={["Tool", "What it returns"]}
          rows={Object.entries(TOOL_SUMMARIES).map(([name, summary]) => [<InlineCode key={name}>{name}</InlineCode>, summary])}
        />
      </DocsSection>

      <DocsSection id="access" title="What the server sees">
        <P>
          The server receives the words your agent searches for and the component names it asks about. It cannot read your project, and it
          keeps nothing between requests. The shadcn CLI installs the components, on your machine.
        </P>
      </DocsSection>

      <DocsSection id="other" title="Without the server">
        <P>
          The same content is public as text. Point an agent at <TextLink href="/llms.txt">llms.txt</TextLink> for every page, or add{" "}
          <InlineCode>.md</InlineCode> to the address of any page to read it as Markdown. Poteto is also a shadcn registry, so the shadcn
          MCP server can search it once <TextLink href="/docs/installation">the registry is added</TextLink>.
        </P>
      </DocsSection>

      <PageNav href="/docs/mcp" />
    </DocsArticle>
  )
}
