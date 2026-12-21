import type { Metadata } from "next"
import { Fragment, Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { catalog } from "@/catalog/generated"
import { isScreen, TIER_LABELS } from "@/catalog/types"
import { ExternalLinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { DemoFrame } from "@/components/docs/demo-frame"
import { DocsCodeBlock } from "@/components/docs/code-block"
import { highlight, readSource, usageSnippet } from "@/components/docs/highlight"
import { InstallTabs } from "@/components/docs/install-tabs"
import { getInstallCommand, INSTALL_MANAGERS } from "@/components/sections/install-command-data"
import { DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode } from "@/components/docs/docs-page"
import { catalogNeighbours, findItem, slimItem, slug as slugify, tierHref } from "@/components/docs/nav"
import { ShowcaseCard } from "@/components/docs/showcase-card"
import { accessibilityFacts, motionFacts } from "@/components/docs/source-facts"

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

export async function generateMetadata(props: PageProps<"/components/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  const item = findItem(slug)
  return item ? { title: item.title, description: item.description, alternates: { canonical: `/components/${item.name}` } } : {}
}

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
    INSTALL_MANAGERS.map(async ({ id: manager }) => {
      const code = getInstallCommand(item.name, manager)
      return { manager, code, html: await highlight(code, "bash") }
    })
  )
  const sources = await Promise.all(
    item.files.map(async (path) => {
      const code = await readSource(path)
      return { path, code, html: await highlight(code) }
    })
  )
  const installable = item.tier !== "foundation"
  const requires = (item.registryDependencies ?? []).flatMap((dep) => findItem(dep.replace("@poteto/", "")) ?? [])
  const surface = item.tier === "base" ? "card" : "stage"
  const tall = isScreen(item)
  const imports = installable ? usageSnippet(sources) : ""
  const usage = imports ? await highlight(imports) : null
  const [hero, ...examples] = demos
  const a11y = accessibilityFacts(sources.map((source) => source.code))
  const motion = motionFacts(sources.map((source) => source.code))
  const { previous, next } = catalogNeighbours(item.name)
  const tierLink = tierHref(item.tier)
  const crumbs = [
    { title: TIER_LABELS[item.tier].title, href: tierLink },
    ...(item.category !== TIER_LABELS[item.tier].title ? [{ title: item.category, href: tierLink.includes("#") ? undefined : `${tierLink}#${slugify(item.category)}` }] : []),
  ]
  const preview = (tall || item.tier === "section") && item.demos[0] ? `/preview/${item.name}/${item.demos[0].id}` : null
  const toc = [
    ...(installable ? [{ id: "installation", title: "Installation" }] : []),
    ...(usage ? [{ id: "usage", title: "Usage" }] : []),
    ...(examples.length ? [{ id: "examples", title: "Examples" }] : []),
    ...examples.map((demo) => ({ id: demo.id.split("/")[1], title: demo.title, depth: 1 })),
    ...(item.props?.length ? [{ id: "props", title: "API reference" }] : []),
    ...(a11y ? [{ id: "accessibility", title: "Accessibility" }] : []),
    ...(motion ? [{ id: "motion", title: "Motion" }] : []),
    ...(previous || next ? [{ id: "related", title: "Related" }] : []),
  ]

  return (
    <DocsArticle toc={toc}>
      <DocsHeader
        eyebrow={crumbs}
        title={item.title}
        lead={item.lead}
        actions={
          preview && (
            <Button variant="outline" nativeButton={false} render={<a href={preview} target="_blank" rel="noreferrer" />}>
              Open preview
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          )
        }
      />

      {hero && (
        <section id={hero.id.split("/")[1]} className="-mt-4 flex scroll-mt-20 flex-col">
          <DemoFrame id={hero.id} html={hero.html} code={hero.code} surface={surface} tall={tall} />
        </section>
      )}

      {installable && (
        <DocsSection id="installation" title="Installation">
          <InstallTabs commands={commands} />
          <details className="group">
            <summary className="cursor-pointer text-ui font-medium text-muted-foreground transition-colors duration-[160ms] hover:text-foreground">Manual installation</summary>
            <div className="mt-3 flex flex-col gap-3">
              {item.name === "icons" ? (
                <p className="text-ui text-muted-foreground">Copy both files into your project. Icons only need React.</p>
              ) : (
                <p className="text-ui text-muted-foreground">
                  Manual installs need the Poteto foundation first: add <InlineCode>@poteto/poteto</InlineCode> for the tokens and{" "}
                  <InlineCode>@poteto/utils</InlineCode> for the configured <InlineCode>cn</InlineCode> helper, then merge their{" "}
                  <InlineCode>globals.css</InlineCode> changes before copying this item.
                </p>
              )}
              {requires.length ? (
                <p className="text-ui text-muted-foreground">
                  Add the Poteto items it builds on first:{" "}
                  {requires.map((dep, index) => (
                    <Fragment key={dep.name}>
                      {index ? ", " : ""}
                      <Link href={`/components/${dep.name}`} className="rounded-dot font-medium text-foreground underline-offset-4 hover:underline focus-visible:shadow-focus focus-visible:outline-none">
                        {dep.title}
                      </Link>
                    </Fragment>
                  ))}
                  .
                </p>
              ) : null}
              {item.dependencies?.length ? (
                <p className="text-ui text-muted-foreground">
                  Install <code className="font-mono text-foreground">{item.dependencies.join(" ")}</code>, then copy these files into your project.
                </p>
              ) : null}
              {sources.map((source) => (
                <DocsCodeBlock key={source.path} html={source.html} code={source.code} label={source.path} />
              ))}
            </div>
          </details>
        </DocsSection>
      )}

      {usage && (
        <DocsSection id="usage" title="Usage">
          <DocsCodeBlock html={usage} code={imports} label="Import" />
        </DocsSection>
      )}

      {examples.length > 0 && (
        <section id="examples" className="flex scroll-mt-20 flex-col gap-10">
          <h2 className="text-heading font-medium">Examples</h2>
          {examples.map((demo) => (
            <section key={demo.id} id={demo.id.split("/")[1]} className="flex scroll-mt-20 flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h3 className="text-title font-medium">{demo.title}</h3>
                <p className="text-ui text-muted-foreground">{demo.description}</p>
              </div>
              <DemoFrame id={demo.id} html={demo.html} code={demo.code} surface={surface} tall={tall} />
            </section>
          ))}
        </section>
      )}

      {item.props?.length ? (
        <DocsSection id="props" title="API reference">
          <div className="hidden overflow-hidden rounded-lg shadow-ring sm:block">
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
                    <td className="px-4 py-2.5 font-mono text-caption whitespace-nowrap">{prop.name}</td>
                    <td className="px-4 py-2.5 font-mono text-caption break-words text-muted-foreground">{prop.type}</td>
                    <td className="px-4 py-2.5 font-mono text-caption whitespace-nowrap">{prop.default ?? "none"}</td>
                    <td className="min-w-[200px] px-4 py-2.5 font-normal text-muted-foreground">{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="flex flex-col overflow-hidden rounded-lg shadow-ring sm:hidden">
            {item.props.map((prop, index) => (
              <div key={prop.name} className={index ? "flex flex-col gap-1.5 border-t border-border p-4" : "flex flex-col gap-1.5 p-4"}>
                <dt className="flex items-baseline justify-between gap-3 font-mono text-caption">
                  <span className="text-foreground">{prop.name}</span>
                  <span className="text-muted-foreground">{prop.default ?? "none"}</span>
                </dt>
                <dd className="font-mono text-caption break-words text-muted-foreground">{prop.type}</dd>
                <dd className="text-ui font-normal text-muted-foreground">{prop.description}</dd>
              </div>
            ))}
          </dl>
        </DocsSection>
      ) : null}

      {a11y && (
        <DocsSection id="accessibility" title="Accessibility">
          <p className="max-w-2xl text-prose text-muted-foreground">Read from the component source, so this lists what the code sets, not what it promises.</p>
          <DocsTable
            head={["Source", "What it uses"]}
            rows={[
              ...(a11y.primitives.length ? [["Built on", <Chips key="p" values={a11y.primitives.map((name) => `Base UI ${name}`)} />]] : []),
              ...(a11y.roles.length ? [["Roles", <Chips key="r" values={a11y.roles} code />]] : []),
              ...(a11y.aria.length ? [["ARIA", <Chips key="a" values={a11y.aria} code />]] : []),
              ...(a11y.keys.length
                ? [
                    [
                      "Keys handled",
                      <span key="k" className="flex flex-wrap gap-1.5">
                        {a11y.keys.map((key) => (
                          <Kbd key={key}>{key}</Kbd>
                        ))}
                      </span>,
                    ],
                  ]
                : []),
            ]}
          />
        </DocsSection>
      )}

      {motion && (
        <DocsSection id="motion" title="Motion">
          <DocsTable
            head={["Kind", "Values"]}
            rows={[
              ...(motion.curves.length ? [["Curves", <Chips key="c" values={motion.curves} code />]] : []),
              ...(motion.durations.length ? [["Durations", <Chips key="d" values={motion.durations} code />]] : []),
              ...(motion.springs.length ? [["Springs", <Chips key="s" values={motion.springs} code />]] : []),
              ...(motion.keyframes.length ? [["Keyframes", <Chips key="k" values={motion.keyframes} code />]] : []),
              ["Reduced motion", motion.reduced.length ? `Handled with ${motion.reduced.join(" and ")}.` : "No reduced motion branch found in the source."],
            ]}
          />
        </DocsSection>
      )}

      {(previous || next) && (
        <DocsSection id="related" title="Related">
          <div className="@container">
            <div className="grid gap-4 @xl:grid-cols-2">
              {previous && <ShowcaseCard item={slimItem(previous)} eyebrow="Previous" />}
              {next && <ShowcaseCard item={slimItem(next)} eyebrow="Next" />}
            </div>
          </div>
        </DocsSection>
      )}
    </DocsArticle>
  )
}

function Chips({ values, code }: { values: string[]; code?: boolean }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {values.map((value) => (code ? <InlineCode key={value}>{value}</InlineCode> : <span key={value} className="text-foreground">{value}</span>))}
    </span>
  )
}
