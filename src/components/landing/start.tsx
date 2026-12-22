import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { SITE_URL } from "@/app/_brand/site"
import { CopyCommand } from "@/components/sections/cta-section-command"
import { startArgs } from "@/components/sections/install-command-data"
import { MCP_NAME, MCP_URL } from "@/lib/mcp/about"
import { AgentSetup } from "./agent-setup"
import { ClosingCoast } from "./closing-coast"

const CLIENTS = [
  { name: "Claude Code", command: `claude mcp add --transport http --scope user ${MCP_NAME} ${MCP_URL}` },
  { name: "Codex", command: `codex mcp add ${MCP_NAME} --url ${MCP_URL}` },
]

function Card({ title, text, href, link, children }: { title: string; text: string; href: string; link: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-3 rounded-xl bg-card p-6 text-left text-foreground md:p-8">
      <h3 className="font-display text-heading font-semibold tracking-[-0.03em]">{title}</h3>
      <p className="mb-3 max-w-[26rem] text-prose font-normal text-muted-foreground">{text}</p>
      {children}
      <Link href={href} className="focus-ring mt-auto inline-flex h-9 items-center gap-1.5 rounded-full text-label font-medium hover:underline">
        {link} <ArrowRightIcon aria-hidden className="size-4" />
      </Link>
    </div>
  )
}

export function Start() {
  return (
    <section aria-labelledby="start">
      <ClosingCoast>
        <div className="relative z-1 flex w-full max-w-[1120px] flex-col items-center px-5 pt-28 pb-[380px] text-center md:pt-36 lg:pb-[min(38vw,520px)]">
          <h2 id="start" className="font-display text-[clamp(2.5rem,6vw,5rem)]/[1.02] font-semibold tracking-[-0.048em] text-balance">Start with one command.</h2>
          <p className="mt-5 max-w-[32rem] text-title/7 font-normal text-balance sm:text-[18px]/7">Get a working chat screen in an empty folder or a Next.js app you already have.</p>
          <div className="mt-12 grid w-full gap-4 md:grid-cols-2">
            <Card title="For you" text="Adds the theme, the fonts and a chat screen at /poteto. Then add anything else by name." href="/docs/installation" link="Installation guide">
              <CopyCommand command={{ args: startArgs(SITE_URL) }} className="max-w-none bg-wash-faint shadow-none" />
            </Card>
            <Card title="For your coding agent" text="Lets your agent search the library, read the props and install what fits." href="/docs/mcp" link="Agent setup">
              <AgentSetup clients={CLIENTS} />
            </Card>
          </div>
        </div>
      </ClosingCoast>
    </section>
  )
}
