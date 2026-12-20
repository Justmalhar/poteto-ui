import type { Metadata } from "next"
import { Code, DocsArticle, DocsHeader, DocsSection, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"

export const metadata: Metadata = {
  title: "Installation",
  description: "Set up shadcn, add the registry and install your first component",
  alternates: { canonical: "/docs/installation" },
}

const REGISTRY = `{
  "registries": {
    "@poteto": "https://poteto-ui.dev/r/{name}.json"
  }
}`

const FONTS = `import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"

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

export default function InstallationPage() {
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
        <Code code="bunx --bun shadcn@latest init -b base -p nova" lang="bash" label="Terminal" />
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
          The CLI never overwrites theme keys your app already defines, so point <InlineCode>--font-sans</InlineCode> and{" "}
          <InlineCode>--font-mono</InlineCode> at the new variables yourself. Display type picks up{" "}
          <InlineCode>--font-jakarta</InlineCode> on its own.
        </P>
        <Code code={THEME} lang="css" label="app/globals.css" />
      </DocsSection>

      <DocsSection id="add" title="Add a component">
        <P>
          Install any item by name. The chat starter is a good first one: it brings the thread, composer, model picker and everything
          they depend on.
        </P>
        <Code code="bunx --bun shadcn@latest add @poteto/chat-starter" lang="bash" label="Terminal" />
        <P>
          Every item depends on <InlineCode>@poteto/utils</InlineCode>, which depends on <InlineCode>@poteto/poteto</InlineCode>, the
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
          From here, browse <TextLink href="/components">all components</TextLink> or read <TextLink href="/docs/theming">Theming</TextLink>{" "}
          to tune the tokens.
        </P>
      </DocsSection>

      <PageNav href="/docs/installation" />
    </DocsArticle>
  )
}
