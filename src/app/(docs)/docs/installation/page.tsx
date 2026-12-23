import { SITE_URL } from "@/app/_brand/site"
import { Code, DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"
import { InstallTabs } from "@/components/docs/install-tabs"
import { commandsFor, readSource } from "@/components/docs/highlight"
import { pageMetadata } from "@/components/docs/pages"
import { startArgs } from "@/components/sections/install-command-data"

export const metadata = pageMetadata("/docs/installation")

const FONTS = `import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-jakarta" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={\`\${inter.variable} \${jakarta.variable} \${mono.variable} antialiased\`}>
      <body>{children}</body>
    </html>
  )
}`

const USAGE = `import { ChatStarter } from "@/components/templates/chat-starter"

export default function Page() {
  return (
    <div className="h-svh">
      <ChatStarter />
    </div>
  )
}`

const CHANGES = [
  ["components.json", "Adds the @poteto registry, so later installs use short names"],
  ["app/globals.css", "Adds the Poteto colors, type scale, radii and motion, for light and dark"],
  ["app/layout.tsx", "Loads Inter, Plus Jakarta Sans and Geist Mono with next/font"],
  ["lib/utils.ts", "Adds the cn helper, set up for the Poteto type scale"],
  ["components/ and hooks/", "Adds the source of the chat screen and of every part it uses"],
  ["app/poteto/page.tsx", "Adds a page that shows the chat screen"],
]

const MCP_CONFIG = `{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}`

export default async function InstallationPage() {
  const [helper, start, unattended, more, mcp, keepTheme, init, registry, add] = await Promise.all([
    readSource("src/lib/utils.ts"),
    commandsFor(startArgs(SITE_URL)),
    commandsFor(`${startArgs(SITE_URL)} -t next -n my-app --no-monorepo -y`),
    commandsFor("add @poteto/usage-dashboard"),
    commandsFor("mcp init --client claude"),
    commandsFor(`add ${SITE_URL}/r/chat-starter.json`),
    commandsFor("init -b base -p nova"),
    commandsFor(`registry add "@poteto=${SITE_URL}/r/{name}.json"`),
    commandsFor("add @poteto/poteto @poteto/chat-starter"),
  ])

  return (
    <DocsArticle
      toc={[
        { id: "start", title: "Run one command" },
        { id: "changes", title: "What the command changed" },
        { id: "check", title: "Check that it worked" },
        { id: "more", title: "Add more components" },
        { id: "agents", title: "Set up a coding agent" },
        { id: "own-theme", title: "Keep your own theme" },
        { id: "manual", title: "Set up by hand" },
        { id: "fonts", title: "Load the fonts by hand" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="Installation"
        lead="One command sets up Poteto and adds a working chat screen. It works in an empty folder or a Next.js app."
      />

      <DocsSection id="start" title="Run one command">
        <P>
          Run this in an empty folder, or in the root of a Next.js app. An existing app needs Tailwind CSS 4, which{" "}
          <InlineCode>create-next-app</InlineCode> sets up by default.
        </P>
        <InstallTabs commands={start} />
        <P>
          In an empty folder, the CLI first asks for a template and a project name. Press Enter twice to get a new Next.js app in a
          folder named <InlineCode>next-app</InlineCode>.
        </P>
        <P>
          A coding agent or a script has no one to press Enter. The CLI then stops at the question and still reports success, so
          put the answers in the command.
        </P>
        <InstallTabs commands={unattended} />
        <P>
          In an app you have worked on, commit your changes first. The command replaces the colors in your global stylesheet and any
          file that shares a name with one of its own, such as <InlineCode>lib/utils.ts</InlineCode>. If the app already has a
          shadcn theme, use <TextLink href="/docs/installation#own-theme">Keep your own theme</TextLink> instead.
        </P>
      </DocsSection>

      <DocsSection id="changes" title="What the command changed">
        <P>
          The shadcn CLI copies source into your project, so everything it added is yours to edit. In an app with a{" "}
          <InlineCode>src</InlineCode> folder, the files are inside it.
        </P>
        <DocsTable head={["File", "Change"]} rows={CHANGES.map(([file, change]) => [<InlineCode key={file}>{file}</InlineCode>, change])} />
      </DocsSection>

      <DocsSection id="check" title="Check that it worked">
        <P>
          Start your dev server and open <InlineCode>/poteto</InlineCode>. You see a composer under the line &quot;What are we building
          today?&quot;. Send a message, and a local script streams a sample reply.
        </P>
        <P>
          If the CLI printed that it skipped your layout, <TextLink href="/docs/installation#fonts">load the fonts by hand</TextLink>. To make the chat
          your home page, move <InlineCode>app/poteto/page.tsx</InlineCode> to <InlineCode>app/page.tsx</InlineCode>.
        </P>
        <P>
          Next, connect a real endpoint with <TextLink href="/docs/streaming">Streaming chat</TextLink>, or turn on{" "}
          <TextLink href="/docs/theming#dark">Dark mode</TextLink>.
        </P>
      </DocsSection>

      <DocsSection id="more" title="Add more components">
        <P>
          Pick a component from <TextLink href="/components">All components</TextLink> and add it by name. The CLI also adds the parts it
          is built from.
        </P>
        <InstallTabs commands={more} />
      </DocsSection>

      <DocsSection id="agents" title="Set up a coding agent">
        <P>
          The shadcn MCP server lets an agent search a registry and install from it. It reads the registries in{" "}
          <InlineCode>components.json</InlineCode>, so run the command at the top of this page first. Then run this one in the same
          folder.
        </P>
        <InstallTabs commands={mcp} />
        <P>
          It writes the file below for Claude Code. For another agent, replace <InlineCode>claude</InlineCode> with{" "}
          <InlineCode>cursor</InlineCode>, <InlineCode>vscode</InlineCode>, <InlineCode>opencode</InlineCode> or{" "}
          <InlineCode>codex</InlineCode>. For Codex, the CLI prints the lines to add to <InlineCode>~/.codex/config.toml</InlineCode>.
        </P>
        <Code code={MCP_CONFIG} lang="json" label=".mcp.json" />
        <P>
          Restart the agent and ask it to list the components in the <InlineCode>@poteto</InlineCode> registry. Poteto also has{" "}
          <TextLink href="/docs/mcp">its own MCP server</TextLink>, which gives an agent the props and the examples of each component.
        </P>
      </DocsSection>

      <DocsSection id="own-theme" title="Keep your own theme">
        <P>
          If your app already uses shadcn, add components by address and skip the setup command. The components then use your colors
          and your text font, and the CLI adds only the tokens you do not have.
        </P>
        <InstallTabs commands={keepTheme} />
        <P>
          The CLI asks before it replaces a file you already have. Answer <InlineCode>y</InlineCode> for{" "}
          <InlineCode>lib/utils.ts</InlineCode> and for the files in <InlineCode>components/ui</InlineCode>, because the Poteto
          components rely on their versions.
        </P>
        <P>
          If <InlineCode>lib/utils.ts</InlineCode> holds helpers of your own, answer no for that file and swap in this{" "}
          <InlineCode>cn</InlineCode>. The stock version reads a Poteto text size as a color and drops the real color next to it.
        </P>
        <Code code={helper} lang="ts" label="lib/utils.ts" />
        <P>
          Large headings use <InlineCode>--font-display</InlineCode>, which the CLI adds to your global stylesheet. Set it to your own
          heading font. If other text shows in a serif font, <InlineCode>--font-sans</InlineCode> refers to itself there, which a stock
          shadcn setup can leave behind. Set it to the font variable from your layout.
        </P>
        <P>This path adds no page, so render the component in one of yours.</P>
        <Code code={USAGE} label="app/page.tsx" />
      </DocsSection>

      <DocsSection id="manual" title="Set up by hand">
        <P>
          These commands do the same work in three parts, so you can review each change. First set up shadcn. If your app already has a{" "}
          <InlineCode>components.json</InlineCode>, skip this one.
        </P>
        <InstallTabs commands={init} />
        <P>
          Then add the <InlineCode>@poteto</InlineCode> name to <InlineCode>components.json</InlineCode>.
        </P>
        <InstallTabs commands={registry} />
        <P>
          Last, add the theme and a component. The CLI asks before it replaces your theme and <InlineCode>lib/utils.ts</InlineCode>. In
          a new app, answer <InlineCode>y</InlineCode> both times. The default is no, and no to the first question cancels the install.
        </P>
        <InstallTabs commands={add} />
        <P>
          Render the component in a page, as in{" "}
          <TextLink href="/docs/installation#own-theme">Keep your own theme</TextLink>, and load the fonts.
        </P>
      </DocsSection>

      <DocsSection id="fonts" title="Load the fonts by hand">
        <P>
          Poteto sets text in Inter, display type in Plus Jakarta Sans and code in Geist Mono. The theme reads them from the three
          variables below. In an existing layout, keep your metadata and add the fonts and the class names.
        </P>
        <Code code={FONTS} label="app/layout.tsx" />
      </DocsSection>

      <PageNav href="/docs/installation" />
    </DocsArticle>
  )
}
