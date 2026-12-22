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

export default async function InstallationPage() {
  const helper = await readSource("src/lib/utils.ts")
  const initCommands = await commandsFor("init -b base -p nova")
  const registryCommands = await commandsFor(`registry add "@poteto=${SITE_URL}/r/{name}.json"`)
  const addCommands = await commandsFor("add @poteto/poteto @poteto/chat-starter")

  return (
    <DocsArticle
      toc={[
        { id: "init", title: "Set up shadcn" },
        { id: "registry", title: "Add the registry" },
        { id: "add", title: "Add the theme and a component" },
        { id: "fonts", title: "Load the fonts" },
        { id: "use", title: "Use it" },
        { id: "own-theme", title: "Keep your own theme" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="Installation"
        lead="Start with a Next.js app and finish with a working chat screen. Run each command in the root of your project."
      />

      <DocsSection id="init" title="Set up shadcn">
        <P>
          Poteto installs through the shadcn CLI and needs Tailwind CSS 4, which <InlineCode>create-next-app</InlineCode> sets up by
          default. If your app already has a <InlineCode>components.json</InlineCode>, skip this step.
        </P>
        <InstallTabs commands={initCommands} />
      </DocsSection>

      <DocsSection id="registry" title="Add the registry">
        <P>
          This command tells the CLI where Poteto lives. It adds the <InlineCode>@poteto</InlineCode> name to{" "}
          <InlineCode>components.json</InlineCode>.
        </P>
        <InstallTabs commands={registryCommands} />
      </DocsSection>

      <DocsSection id="add" title="Add the theme and a component">
        <P>
          Name <InlineCode>@poteto/poteto</InlineCode>, the theme, in the first install. The CLI replaces the colors, radii and fonts
          from init only when you ask for the theme by name. The chat starter brings the thread, the composer, the model picker and
          everything they depend on.
        </P>
        <P>
          The CLI asks before it replaces your theme and <InlineCode>lib/utils.ts</InlineCode>. In a new app, answer{" "}
          <InlineCode>y</InlineCode> both times. The default is no, and no to the first question cancels the install.
        </P>
        <InstallTabs commands={addCommands} />
        <P>
          Later installs need only the name of the component, such as <InlineCode>add @poteto/usage-dashboard</InlineCode>.
        </P>
      </DocsSection>

      <DocsSection id="fonts" title="Load the fonts">
        <P>
          Poteto sets text in Inter, display type in Plus Jakarta Sans and code in Geist Mono. The theme reads them from the three
          variables below. In an existing layout, keep your metadata and add the fonts and the class names.
        </P>
        <Code code={FONTS} label="app/layout.tsx" />
      </DocsSection>

      <DocsSection id="use" title="Use it">
        <P>
          Components land in <InlineCode>components/</InlineCode> as source you own. Import one and render it.
        </P>
        <Code code={USAGE} label="app/page.tsx" />
        <P>
          Start your dev server and open the page. You see a composer under the line &quot;What are we building today?&quot;, and a
          sent message gets a sample reply from a local script. To connect a real endpoint, follow{" "}
          <TextLink href="/docs/streaming">Streaming chat</TextLink>. To turn on dark mode, see{" "}
          <TextLink href="/docs/theming#dark">Dark mode</TextLink>.
        </P>
      </DocsSection>

      <DocsSection id="own-theme" title="Keep your own theme">
        <P>
          In an app that already has a theme, leave <InlineCode>@poteto/poteto</InlineCode> out of the command. The components then use
          your colors, radii and fonts, and the CLI adds only the tokens you do not have.
        </P>
        <P>
          If <InlineCode>lib/utils.ts</InlineCode> holds helpers of your own, answer no when the CLI asks to replace it, then swap in
          this <InlineCode>cn</InlineCode>. The stock version reads a Poteto text size as a color and drops the real color next to it.
        </P>
        <Code code={helper} lang="ts" label="lib/utils.ts" />
      </DocsSection>

      <PageNav href="/docs/installation" />
    </DocsArticle>
  )
}
