import { Code, DocsArticle, DocsHeader, DocsSection, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"
import { commandsFor, readSource } from "@/components/docs/highlight"
import { InstallTabs } from "@/components/docs/install-tabs"
import Chat from "./chat"

export const metadata = {
  title: "Streaming chat",
  description: "Connect a composer and thread to a streaming Next.js route with cancellation and error handling.",
  alternates: { canonical: "/docs/streaming" },
}

export default async function StreamingGuide() {
  const [commands, client, server] = await Promise.all([
    commandsFor("add @poteto/thread @poteto/message @poteto/streaming-text @poteto/composer"),
    readSource("src/app/(docs)/docs/streaming/chat.tsx"),
    readSource("src/app/api/example-chat/route.ts"),
  ])

  return (
    <DocsArticle toc={[
      { id: "demo", title: "Try it" },
      { id: "setup", title: "Install the components" },
      { id: "server", title: "Stream a reply" },
      { id: "client", title: "Read the stream" },
      { id: "model", title: "Connect a model" },
    ]}>
      <DocsHeader eyebrow="Getting started" title="Streaming chat" lead="Build a chat that displays text as it arrives. Stop a response with Escape and keep the words already on screen." />
      <DocsSection id="demo" title="Try it">
        <P>This example streams two sample replies over HTTP. Your browser sends only the topic, streaming or stopping. Your message stays on this page.</P>
        <div className="rounded-xl bg-stage py-3"><Chat /></div>
      </DocsSection>
      <DocsSection id="setup" title="Install the components">
        <P>Follow the <TextLink href="/docs/installation">registry setup</TextLink> once, then add these components to your Next.js project.</P>
        <InstallTabs commands={commands} />
      </DocsSection>
      <DocsSection id="server" title="Stream a reply">
        <P>The route returns plain UTF-8 text. A short delay between words makes cancellation easy to test.</P>
        <Code code={server} label="app/api/example-chat/route.ts" lang="ts" />
      </DocsSection>
      <DocsSection id="client" title="Read the stream">
        <P>Each submission gets its own <InlineCode>AbortController</InlineCode>. The composer switches to Stop until the reader finishes or the request fails.</P>
        <Code code={client} label="app/chat/page.tsx" />
      </DocsSection>
      <DocsSection id="model" title="Connect a model">
        <P>To send a prompt to your own backend, change the request body to <InlineCode>JSON.stringify({"{ prompt }"})</InlineCode> and read that field in the route. Keep provider credentials on the server and pass the request signal to the model call.</P>
        <P>Return the model&apos;s text stream as the response body. If the provider sends server-sent events, extract each text delta on the server before writing it to the stream.</P>
      </DocsSection>
      <PageNav href="/docs/streaming" />
    </DocsArticle>
  )
}
