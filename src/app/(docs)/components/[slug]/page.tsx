import type { Metadata } from "next"
import { Fragment, Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { catalog } from "@/catalog/generated"
import { isScreen, TIER_LABELS } from "@/catalog/types"
import { ExternalLinkIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { ComponentFallback } from "@/components/docs/component-fallback"
import { DemoFrame } from "@/components/docs/demo-frame"
import { DocsCodeBlock } from "@/components/docs/code-block"
import { highlight } from "@/components/docs/highlight"
import { InstallTabs } from "@/components/docs/install-tabs"
import { loadItem } from "@/components/docs/item-source"
import { PageJsonLd } from "@/components/docs/json-ld"
import { getInstallCommand, INSTALL_MANAGERS } from "@/components/sections/install-command-data"
import { DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode, TextLink } from "@/components/docs/docs-page"
import { pageMetadata } from "@/components/docs/pages"
import { catalogNeighbours, findItem, slimItem, slug as slugify, tierHref } from "@/components/docs/nav"
import { ShowcaseCard } from "@/components/docs/showcase-card"
import { accessibilityFacts, motionFacts } from "@/components/docs/source-facts"

// Every slug is prerendered, so an unknown one waits for its own render and answers 404. Without this the
// shared shell goes out first, and with it a 200.
export const ensureStatic = "navigation"

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

export async function generateMetadata(props: PageProps<"/components/[slug]">): Promise<Metadata> {
  const { slug } = await props.params
  return findItem(slug) ? pageMetadata(`/components/${slug}`) : { title: "Page not found" }
}

export default function ComponentPage(props: PageProps<"/components/[slug]">) {
  return (
    <Suspense fallback={<ComponentFallback />}>
      <ComponentDetail params={props.params} />
    </Suspense>
  )
}

async function ComponentDetail({ params }: { params: PageProps<"/components/[slug]">["params"] }) {
  const { slug } = await params
  const item = findItem(slug)
  if (!item) notFound()

  const { installable, imports, requires, ...plain } = await loadItem(item)
  const demos = await Promise.all(plain.demos.map(async (demo) => ({ ...demo, id: `${item.name}/${demo.id}`, html: await highlight(demo.code) })))
  const sources = await Promise.all(plain.sources.map(async (source) => ({ ...source, html: await highlight(source.code) })))
  const shared = await Promise.all(plain.shared.map(async (file) => ({ ...file, html: await highlight(file.code) })))
  const commands = await Promise.all(
    INSTALL_MANAGERS.map(async ({ id: manager }) => {
      const code = getInstallCommand(item.name, manager)
      return { manager, code, html: await highlight(code, "bash") }
    })
  )
  const surface = item.tier === "base" ? "card" : "stage"
  const tall = isScreen(item)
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
      <PageJsonLd path={`/components/${item.name}`} />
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
          <p className="text-ui text-muted-foreground">
            First Poteto component in this project? Follow <TextLink href="/docs/installation">Installation</TextLink> once to add the
            registry and the theme.
          </p>
          <InstallTabs commands={commands} />
          <details className="group">
            <summary className="focus-ring w-fit cursor-pointer rounded-xs text-ui font-medium text-muted-foreground transition-colors duration-[160ms] hover:text-foreground">Manual installation</summary>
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

      {shared.length > 0 && (
        <details className="group">
          <summary className="focus-ring w-fit cursor-pointer rounded-xs text-ui font-medium text-muted-foreground transition-colors duration-[160ms] hover:text-foreground">Files the examples share</summary>
          <div className="mt-3 flex flex-col gap-3">
            <p className="text-ui text-muted-foreground">The examples on this page import sample content from here. Save it beside the example you copy.</p>
            {shared.map((file) => (
              <DocsCodeBlock key={file.path} html={file.html} code={file.code} label={file.path} />
            ))}
          </div>
        </details>
      )}

      {item.props?.length ? (
        <DocsSection id="props" title="API reference">
          <DocsTable
            layout="props"
            head={["Prop", "Type", "Default", "Description"]}
            rows={item.props.map((prop) => [
              <code key="name" className="font-mono font-medium">{prop.name}</code>,
              <code key="type" className="font-mono text-signal dark:text-[color-mix(in_srgb,var(--pt-signal)_65%,white)]">{prop.type}</code>,
              prop.default == null ? (
                <span key="none" className="text-ink-64">None</span>
              ) : (
                <code key="default" className="box-decoration-clone rounded-xs bg-ember/8 px-1.5 py-0.5 font-mono text-ember">{prop.default}</code>
              ),
              prop.description,
            ])}
          />
        </DocsSection>
      ) : null}

      {a11y && (
        <DocsSection id="accessibility" title="Accessibility">
          <p className="max-w-2xl text-prose text-muted-foreground">Accessibility features found in the component source.</p>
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
      {values.map((value) => (code ? <code key={value} className="rounded-xs bg-signal/6 px-1.5 py-0.5 font-mono text-signal dark:text-[color-mix(in_srgb,var(--pt-signal)_65%,white)]">{value}</code> : <span key={value} className="text-foreground">{value}</span>))}
    </span>
  )
}
