import type { Metadata } from "next"
import { SITE_URL } from "@/app/_brand/site"
import { Code, DocsArticle, DocsHeader, DocsSection, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"
import { InstallTabs } from "@/components/docs/install-tabs"
import { commandsFor, readSource } from "@/components/docs/highlight"

export const metadata: Metadata = {
  title: "Installation",
  description: "Set up shadcn, add the registry and install your first component",
  alternates: { canonical: "/docs/installation" },
}

const REGISTRY = `{
  "registries": {
    "@poteto": "${SITE_URL}/r/{name}.json"
  }
}`

const FONTS = `import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-jakarta" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={\`\${inter.variable} \${jakarta.variable} \${mono.variable}\`}>
      <body>{children}</body>
    </html>
  )
}`

const THEME = `@theme inline {
  --font-sans: var(--font-inter);
  --font-display: var(--font-jakarta);
  --font-mono: var(--font-geist-mono);
}`

const USAGE = `import { ChatStarter } from "@/components/templates/chat-starter"

export default function Page() {
  return (
    <div className="h-svh">
      <ChatStarter />
    </div>
  )
}`

export default async function InstallationPage() {
  const helper = await readSource("src/lib/utils.ts")
  const initCommands = await commandsFor("init -b base -p nova")
  const addCommands = await commandsFor("add @poteto/poteto @poteto/chat-starter")

  return (
    <DocsArticle
      toc={[
        { id: "init", title: "Set up shadcn" },
        { id: "registry", title: "Add the registry" },
        { id: "fonts", title: "Load the fonts" },
        { id: "add", title: "Add a component" },
        { id: "use", title: "Use it" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="Installation"
        lead="Four steps take a Next.js app from nothing to a working chat screen: set up shadcn, add the Poteto registry, load the fonts, then add a component."
      />

      <DocsSection id="init" title="Set up shadcn">
        <P>
          Poteto builds on the Base UI version of shadcn. In a new or existing Next.js app, run init with the base preset. It writes{" "}
          <InlineCode>components.json</InlineCode> and the <InlineCode>cn</InlineCode> helper.
        </P>
        <InstallTabs commands={initCommands} />
      </DocsSection>

      <DocsSection id="registry" title="Add the registry">
        <P>
          Tell the CLI where Poteto lives by adding the <InlineCode>@poteto</InlineCode> namespace to{" "}
          <InlineCode>components.json</InlineCode>.
        </P>
        <Code code={REGISTRY} lang="json" label="components.json" />
      </DocsSection>

      <DocsSection id="fonts" title="Load the fonts">
        <P>
          Poteto sets UI and prose in Inter, display type in Plus Jakarta Sans and code in Geist Mono. Load all three with{" "}
          <InlineCode>next/font</InlineCode> and expose them as CSS variables on the root element.
        </P>
        <Code code={FONTS} label="app/layout.tsx" />
        <P>
          Your app may retain existing theme values. Point <InlineCode>--font-sans</InlineCode> and{" "}
          <InlineCode>--font-mono</InlineCode> at the new variables yourself. Display type picks up{" "}
          <InlineCode>--font-jakarta</InlineCode> on its own.
        </P>
        <Code code={THEME} lang="css" label="app/globals.css" />
      </DocsSection>

      <DocsSection id="add" title="Add a component">
        <P>
          Install any item by name. The chat starter is a good first one: it brings the thread, composer, model picker and everything
          they depend on. Name <InlineCode>@poteto/poteto</InlineCode>, the theme, in this first command, because the CLI replaces the
          colors, radii and fonts from init only when you ask for the theme by name.
        </P>
        <InstallTabs commands={addCommands} />
        <P>
          If shadcn asks to replace <InlineCode>lib/utils.ts</InlineCode>, keep any helpers your app uses. Merge the
          following <InlineCode>cn</InlineCode> configuration so text sizes and colors can coexist.
        </P>
        <Code code={helper} lang="ts" label="lib/utils.ts" />
        <P>
          Provider icons work on their own. Other components depend on <InlineCode>@poteto/utils</InlineCode>, which depends on <InlineCode>@poteto/poteto</InlineCode>, the
          theme. The first install merges the Poteto tokens, utilities and keyframes into your <InlineCode>globals.css</InlineCode>, so
          later installs just add files.
        </P>
      </DocsSection>

      <DocsSection id="use" title="Use it">
        <P>
          Components land in <InlineCode>components/</InlineCode> as source you own. Import one and render it.
        </P>
        <Code code={USAGE} label="app/page.tsx" />
        <P>
          Chat Starter uses local examples. Connect a thread to an HTTP endpoint in <TextLink href="/docs/streaming">Streaming chat</TextLink> or read <TextLink href="/docs/theming">Theming</TextLink>{" "}
          to tune the tokens.
        </P>
      </DocsSection>

      <PageNav href="/docs/installation" />
    </DocsArticle>
  )
}
