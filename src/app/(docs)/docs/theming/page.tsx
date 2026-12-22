import type { Metadata } from "next"
import { cn } from "@/lib/utils"
import { Code, DocsArticle, DocsHeader, DocsSection, DocsTable, InlineCode, P, PageNav, TextLink } from "@/components/docs/docs-page"

export const metadata: Metadata = {
  title: "Theming",
  description: "Ink, the wash ladder, radii, type, motion and dark mode",
  alternates: { canonical: "/docs/theming" },
}

const INK = `color-mix(in srgb, var(--foreground) 6%, var(--card))`

const WASH = [
  ["bg-wash-faint", "4%", "A quiet secondary to a secondary, such as Undo", "bg-wash-faint"],
  ["bg-wash", "6%", "Chips, the user bubble, secondary pills", "bg-wash"],
  ["bg-track", "8%", "Empty tracks: progress, context room left", "bg-track"],
  ["bg-wash-firm", "10%", "Hover on a wash control", "bg-wash-firm"],
  ["bg-wash-on", "12%", "Pressed or selected wash control", "bg-wash-on"],
  ["bg-rule", "16%", "Inactive step dots, strong dividers", "bg-rule"],
] as const

const RADII = [
  ["rounded-dot", "2px", "Dots, waveform bars, swatches"],
  ["rounded-xs", "6px", "Inline code, ends of a tall stacked bar"],
  ["rounded-sm", "10px", "Inner tiles, thumbnails, menu rows"],
  ["rounded-md", "14px", "Code blocks, attachment previews"],
  ["rounded-lg", "20px", "Cards, bubbles, toasts. The house radius."],
  ["rounded-xl", "28px", "The composer, gallery tiles, sheets"],
  ["rounded-full", "999px", "Every pill, chip, button and avatar"],
]

const TYPE = [
  ["text-meta", "11 / 14", "Badges, counts in corners"],
  ["text-caption", "12 / 16", "Timestamps, the model name under a message"],
  ["text-ui", "13 / 17", "The default control label"],
  ["text-label", "14 / 18", "Buttons, toast titles"],
  ["text-prose", "15 / 24", "Message bodies, at weight 400"],
  ["text-title", "16 / 20", "Card titles, composer text"],
  ["text-heading", "20 / 26", "Section headings inside a panel"],
  ["text-figure", "30 / 32", "Big numbers: tokens, cost, percent"],
  ["text-display", "52 / 56", "Hero lines and empty state greetings"],
]

const MOTION = [
  ["ease-out-soft", "The default curve for presses, fades and layout settles"],
  ["ease-pop", "Arrivals with a small overshoot: a chip or a bubble lands"],
  ["ease-spring", "Press feedback on chips and toggles"],
  ["ease-fold", "Width and size changes that should read as folding"],
]

const PROVIDER = `import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"
import { ThemeProvider } from "next-themes"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-jakarta" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={\`\${inter.variable} \${jakarta.variable} \${mono.variable} antialiased\`}>
      <body>
        <ThemeProvider attribute="class">{children}</ThemeProvider>
      </body>
    </html>
  )
}`

const DARK = `@custom-variant dark (&:is(.dark *));

.dark {
  --background: #000000;
  --foreground: #ffffff;
  --card: #1a1a1a;
  --popover: #262626;
  --pt-stage: #0f0f0f;
}`

export default function ThemingPage() {
  return (
    <DocsArticle
      toc={[
        { id: "ink", title: "One ink, one slab" },
        { id: "wash", title: "The wash ladder" },
        { id: "radius", title: "Radius" },
        { id: "type", title: "Type scale" },
        { id: "motion", title: "Motion" },
        { id: "dark", title: "Dark mode" },
      ]}
    >
      <DocsHeader
        eyebrow="Getting started"
        title="Theming"
        lead="Every value in Poteto comes from a small set of tokens. Change a token and every component follows, in light and dark."
      />

      <DocsSection id="ink" title="One ink, one slab">
        <P>
          There is one ink, the foreground, and one slab, the surface a component sits on. Every wash is a percentage of ink mixed into
          the slab, so the same token stays correct in light mode, in dark mode and on any card color.
        </P>
        <Code code={INK} lang="css" label="The value of bg-wash" />
        <P>
          Poteto uses the standard shadcn variable names, <InlineCode>--background</InlineCode>, <InlineCode>--card</InlineCode>,{" "}
          <InlineCode>--primary</InlineCode> and the rest, so it themes with your app. Its own additions carry a{" "}
          <InlineCode>--pt-</InlineCode> prefix. One example is <InlineCode>--pt-stage</InlineCode>, the warm grey a white
          slab sits on. See <TextLink href="/components/color">Color</TextLink> for the full palette.
        </P>
        <P>
          <TextLink href="/docs/installation">Installation</TextLink> writes the tokens to your <InlineCode>globals.css</InlineCode>.
          To change the look of your app, edit the values there, under <InlineCode>:root</InlineCode> for light and{" "}
          <InlineCode>.dark</InlineCode> for dark.
        </P>
      </DocsSection>

      <DocsSection id="wash" title="The wash ladder">
        <P>
          These are the grey fills that components use. Each utility is named for its purpose, not its shade.
        </P>
        <DocsTable
          head={["Utility", "Ink", "Use"]}
          rows={WASH.map(([name, mix, use, swatch]) => [
            <span key="name" className="flex items-baseline gap-2.5">
              <span aria-hidden className={cn("size-4 shrink-0 self-center rounded-xs", swatch)} />
              {name}
            </span>,
            mix,
            use,
          ])}
        />
        <P>
          Text takes <InlineCode>text-muted-foreground</InlineCode> for secondary lines and <InlineCode>text-ink-3</InlineCode> for icons
          at rest. Edges are a 1px ring drawn with <InlineCode>shadow-ring</InlineCode>; only popovers, menus and dialogs get{" "}
          <InlineCode>shadow-float</InlineCode>. <TextLink href="/components/elevation">Elevation</TextLink> shows every tier.
        </P>
      </DocsSection>

      <DocsSection id="radius" title="Radius">
        <P>
          A nested corner is the outer radius minus the padding between them, so a 28px composer with 8px of padding holds 20px
          children.
        </P>
        <DocsTable head={["Utility", "Value", "Use"]} rows={RADII} />
      </DocsSection>

      <DocsSection id="type" title="Type scale">
        <P>
          Nine steps cover everything. UI text uses weight 500, prose uses 400, and display lines use 600. Nothing is ever bold.{" "}
          <TextLink href="/components/typography">Typography</TextLink> shows each step in use.
        </P>
        <DocsTable head={["Utility", "Size / line", "Use"]} rows={TYPE} />
      </DocsSection>

      <DocsSection id="motion" title="Motion">
        <P>
          Four durations do most of the work: 160ms for color and press, 220ms for fades, 260ms for state changes and 420ms for panels.
          Exits run faster than entrances. Layout changes use one spring,{" "}
          <InlineCode>{"{ stiffness: 380, damping: 34, mass: 0.7 }"}</InlineCode>.
        </P>
        <DocsTable head={["Utility", "Use"]} rows={MOTION} />
        <P>
          Pressables shrink to 0.96 with the <InlineCode>press</InlineCode> utility, and every animation has a reduced motion version
          that keeps the state change and drops the travel. <TextLink href="/components/motion">Motion</TextLink> plays each curve.
        </P>
      </DocsSection>

      <DocsSection id="dark" title="Dark mode">
        <P>
          The dark tokens apply when the root element has the <InlineCode>dark</InlineCode> class. A new Next.js app does not set it.
          Install <InlineCode>next-themes</InlineCode> and add its provider to the layout from{" "}
          <TextLink href="/docs/installation#fonts">Installation</TextLink>. It follows the system setting.
        </P>
        <Code code={PROVIDER} label="app/layout.tsx" />
        <P>
          The theme redefines the base tokens under that class. The wash ladder has no dark values of its own, because it is mixed from
          ink and slab. These are the values that set the dark surfaces.
        </P>
        <Code code={DARK} lang="css" label="app/globals.css" />
        <P>
          In dark mode floating layers step one shade lighter than cards, so a menu still reads above the surface it opens from.
        </P>
      </DocsSection>

      <PageNav href="/docs/theming" />
    </DocsArticle>
  )
}
