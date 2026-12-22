import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { DocsArticle, DocsHeader, DocsSection, P, PageNav, TextLink } from "@/components/docs/docs-page"
import { navGroups } from "@/components/docs/nav"

export const metadata: Metadata = {
  title: "Introduction",
  description: "What Poteto UI is and how its tiers fit together",
  alternates: { canonical: "/docs/introduction" },
}

const PRINCIPLES = [
  ["Quiet chrome, loud content", "Interface chrome stays grayscale. Color is saved for the conversation, the data and the person using it."],
  ["Tone before line", "Surfaces separate by tone first, a white slab on a warm grey stage, then by a hairline ring. Shadows only appear on things that float."],
  ["Press, don't lift", "Controls answer the pointer by shrinking slightly. Nothing floats up on hover."],
  ["Small type, firm weight", "UI text is 13px at weight 500. Hierarchy comes from size steps and ink strength, never from bold."],
  ["Respect the reader", "Animations follow the reduced motion setting, icon buttons carry labels and small targets get a larger hit area."],
]

export default function IntroductionPage() {
  const tiers = navGroups()
  return (
    <DocsArticle
      toc={[
        { id: "what", title: "What it is" },
        { id: "tiers", title: "The tiers" },
        { id: "principles", title: "Principles" },
        { id: "next", title: "Next steps" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="Introduction"
        lead="Poteto UI is a set of components for AI chat interfaces. You install each one into your own project with the shadcn CLI, so the source is yours to read and change."
      />

      <DocsSection id="what" title="What it is">
        <P>
          Poteto is a shadcn registry, not a package. The shadcn CLI copies a component&apos;s source and everything it needs into
          your project, styled with Tailwind and the Poteto tokens. To change a component, edit its file.
        </P>
        <P>
          The base layer has the same exports as shadcn. It is built on Base UI and restyled to one design language. The AI elements
          are composed only from that layer, so a streaming reply and a button belong to the same product.
        </P>
      </DocsSection>

      <DocsSection id="tiers" title="The tiers">
        <P>Components are grouped by how much of an interface they cover. Base is the layer that the other tiers build on.</P>
        <div className="grid gap-3 sm:grid-cols-2">
          {tiers.map((group) => (
            <Link
              key={group.tier}
              href={group.href}
              className="focus-ring group flex flex-col gap-1 rounded-lg bg-stage p-5 transition-colors duration-[160ms] hover:bg-[color-mix(in_srgb,var(--foreground)_3%,var(--pt-stage))]"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-title font-medium">{group.title}</span>
              </span>
              <span className="text-ui font-normal text-muted-foreground">{group.blurb}</span>
            </Link>
          ))}
        </div>
      </DocsSection>

      <DocsSection id="principles" title="Principles">
        <P>Five rules shape every component.</P>
        <dl className="flex flex-col gap-4">
          {PRINCIPLES.map(([term, detail]) => (
            <div key={term} className="flex max-w-2xl flex-col gap-1">
              <dt className="text-label font-medium">{term}</dt>
              <dd className="text-prose text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
      </DocsSection>

      <DocsSection id="next" title="Next steps">
        <P>
          Set up a project in <TextLink href="/docs/installation">Installation</TextLink>, change the tokens in{" "}
          <TextLink href="/docs/theming">Theming</TextLink>, or go straight to the components.
        </P>
        <Link href="/components" className="focus-ring flex w-fit items-center gap-1.5 rounded-full text-ui font-medium text-foreground">
          Browse all components
          <ArrowRightIcon aria-hidden className="size-3.5" />
        </Link>
      </DocsSection>

      <PageNav href="/docs/introduction" />
    </DocsArticle>
  )
}
