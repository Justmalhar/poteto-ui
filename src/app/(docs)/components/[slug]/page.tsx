import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { catalog } from "@/catalog/generated"
import { DemoCell } from "@/components/docs/demo-cell"
import { DocsCodeBlock } from "@/components/docs/code-block"
import { highlight, readSource } from "@/components/docs/highlight"
import { InstallTabs } from "@/components/docs/install-tabs"
import { findItem, neighbours } from "@/components/docs/nav"
import { PreviewFrame } from "@/components/docs/preview-frame"
import { Toc } from "@/components/docs/toc"

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

export async function generateMetadata(props: PageProps<"/components/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const item = findItem(slug)
  return item ? { title: item.title, description: item.description } : {}
}

const MANAGERS = [
  ["bun", "bunx --bun shadcn@latest add"],
  ["pnpm", "pnpm dlx shadcn@latest add"],
  ["npm", "npx shadcn@latest add"],
  ["yarn", "yarn dlx shadcn@latest add"],
] as const

export default function ComponentPage(props: PageProps<"/components/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
      <ComponentDetail params={props.params} />
    </Suspense>
  )
}

async function ComponentDetail({ params }: { params: PageProps<"/components/[slug]">["params"] }) {
  const { slug } = await params
  const item = findItem(slug)
  if (!item) notFound()

  const demos = await Promise.all(
    item.demos.map(async (demo) => {
      const code = await readSource(`src/catalog/${item.name}/demos/${demo.id}.tsx`)
      return { ...demo, id: `${item.name}/${demo.id}`, code, html: await highlight(code) }
    })
  )
  const commands = await Promise.all(
    MANAGERS.map(async ([manager, prefix]) => {
      const code = `${prefix} @poteto/${item.name}`
      return { manager, code, html: await highlight(code, "bash") }
    })
  )
  const sources = await Promise.all(
    item.files.map(async (path) => {
      const code = await readSource(path)
      return { path, code, html: await highlight(code) }
    })
  )
  const isBase = item.tier === "base"
  const installable = item.tier !== "foundation"
  const toc = [
    ...(isBase ? [] : [{ id: "preview", title: "Preview" }]),
    ...(installable ? [{ id: "installation", title: "Installation" }] : []),
    ...item.demos.map((demo) => ({ id: demo.id, title: demo.title })),
    ...(item.props?.length ? [{ id: "props", title: "Props" }] : []),
  ]
  const { previous, next } = neighbours(item.name)

  return (
    <div className="flex gap-12 pt-8">
      <article className="flex min-w-0 flex-1 flex-col gap-12">
        <header className="flex flex-col gap-3">
          <p className="text-ui text-muted-foreground">{item.category}</p>
          <h1 className="font-display text-[28px] leading-9 font-semibold tracking-[-0.012em]">{item.title}</h1>
          <p className="max-w-2xl text-prose text-muted-foreground">{item.lead}</p>
        </header>

        {!isBase && (
          <section id="preview" className="scroll-mt-20">
            <PreviewFrame demos={demos.map(({ id, title, html, code }) => ({ id, title, html, code }))} />
          </section>
        )}

        {installable && (
        <section id="installation" className="flex scroll-mt-20 flex-col gap-3">
          <h2 className="text-heading font-medium">Installation</h2>
          <p className="text-prose text-muted-foreground">Add the component with the shadcn CLI. Dark mode is ready: it follows Poteto tokens automatically.</p>
          <InstallTabs commands={commands} />
          <details className="group">
            <summary className="cursor-pointer text-ui font-medium text-muted-foreground hover:text-foreground">Manual installation</summary>
            <div className="mt-3 flex flex-col gap-3">
              {item.dependencies?.length ? (
                <p className="text-ui text-muted-foreground">
                  Install <code className="font-mono text-foreground">{item.dependencies.join(" ")}</code>, then copy:
                </p>
              ) : null}
              {sources.map((source) => (
                <DocsCodeBlock key={source.path} html={source.html} code={source.code} label={source.path} />
              ))}
            </div>
          </details>
        </section>
        )}

        {isBase ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {demos.map((demo, index) => (
              <DemoCell key={demo.id} index={index} id={demo.id} title={demo.title} description={demo.description} html={demo.html} code={demo.code} surface="card" />
            ))}
          </div>
        ) : (
          demos.map((demo) => (
            <section key={demo.id} id={demo.id.split("/")[1]} className="flex scroll-mt-20 flex-col gap-3">
              <h2 className="text-heading font-medium">{demo.title}</h2>
              <p className="text-prose text-muted-foreground">{demo.description}</p>
              <DemoCell index={0} id={demo.id} title={demo.title} description="Live preview. Toggle to see the source." html={demo.html} code={demo.code} />
            </section>
          ))
        )}

        {item.props?.length ? (
          <section id="props" className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-heading font-medium">Props</h2>
            <div className="overflow-x-auto rounded-lg shadow-ring">
              <table className="w-full text-left text-ui">
                <thead className="bg-wash text-muted-foreground">
                  <tr>
                    <th className="h-9 px-4 font-medium">Prop</th>
                    <th className="h-9 px-4 font-medium">Type</th>
                    <th className="h-9 px-4 font-medium">Default</th>
                    <th className="h-9 px-4 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {item.props.map((prop) => (
                    <tr key={prop.name} className="border-t border-border align-top">
                      <td className="px-4 py-2.5 font-mono text-[12px]">{prop.name}</td>
                      <td className="px-4 py-2.5 font-mono text-[12px] text-muted-foreground">{prop.type}</td>
                      <td className="px-4 py-2.5 font-mono text-[12px]">{prop.default ?? "none"}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{prop.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        <nav aria-label="Related" className="grid gap-4 sm:grid-cols-2">
          {[previous, next].map((entry, index) =>
            entry ? (
              <Link key={entry.name} href={`/components/${entry.name}`} className="focus-ring flex flex-col gap-1 rounded-lg bg-card p-5 shadow-ring transition-colors duration-[160ms] hover:bg-wash">
                <span className="text-caption text-muted-foreground">{index === 0 ? "Previous" : "Next"}</span>
                <span className="text-title font-medium">{entry.title}</span>
                <span className="line-clamp-1 text-ui text-muted-foreground">{entry.description}</span>
              </Link>
            ) : (
              <span key={index} />
            )
          )}
        </nav>
      </article>
      <Toc entries={toc} />
    </div>
  )
}
