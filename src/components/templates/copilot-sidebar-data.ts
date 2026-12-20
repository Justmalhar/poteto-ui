import type { Reply } from "@/components/templates/assistant-modal-chat"

type Block = { id: string; kind: "title" | "heading" | "paragraph"; text: string }

type Change =
  | { kind: "replace"; blockId: string; label: string; text: string }
  | { kind: "insert"; afterId: string; label: string; block: Block }

const DOC: Block[] = [
  { id: "title", kind: "title", text: "Offline mode launch brief" },
  {
    id: "p1",
    kind: "paragraph",
    text: "We are planning to ship offline mode for the mobile app at some point in early March, assuming that the sync engine work lands on time and that there are no major surprises during the beta, which we think is fairly likely to go smoothly.",
  },
  { id: "h1", kind: "heading", text: "Why now" },
  {
    id: "p2",
    kind: "paragraph",
    text: "Field teams lose signal on site visits every day. Support logged 412 tickets last quarter about lost edits, and it is the most requested feature in the last two customer surveys.",
  },
  {
    id: "p3",
    kind: "paragraph",
    text: "Users must ensure that the application has been opened at least once while connected in order for the initial data synchronisation to be completed prior to offline usage.",
  },
  { id: "h2", kind: "heading", text: "Rollout" },
  {
    id: "p4",
    kind: "paragraph",
    text: "The beta opens to 5% of Team accounts on 17 February. We widen to 50% on 3 March if conflict rates stay under 0.5%, then ship to everyone on 10 March with a blog post and an in-app tour.",
  },
  {
    id: "p5",
    kind: "paragraph",
    text: "Sync conflicts resolve last write wins for fields and keep both versions for notes. Anything we cannot merge shows up in a Conflicts tray so nobody loses work without seeing it.",
  },
]

const REWRITES: Record<string, { tighten: string; friendly: string; explain: string }> = {
  p1: {
    tighten: "We plan to ship offline mode for mobile in early March, once the sync engine lands and the beta comes back clean.",
    friendly: "Offline mode is coming to the mobile app in early March. The sync engine is the last big piece, and we expect a smooth beta.",
    explain: "It sets the **launch window**: early March, gated on the sync engine and a clean beta.",
  },
  p2: {
    tighten: "Field teams lose signal on site visits daily. Lost edits drove 412 support tickets last quarter, and offline mode topped our last two surveys.",
    friendly: "Our field teams drop signal on site visits all the time. Last quarter that meant 412 tickets about lost edits, and it is what customers ask us for most.",
    explain: "It is the **case for building this now**: daily signal loss in the field and 412 lost edit tickets.",
  },
  p3: {
    tighten: "Open the app once while online so it can sync before you go offline.",
    friendly: "Before heading somewhere without signal, open the app once while you are online. That first sync is all it needs.",
    explain: "It explains the **first sync**: the app needs one online launch to download data, then it works without signal.",
  },
  p4: {
    tighten: "Beta: 5% of Team accounts on 17 Feb. 50% on 3 Mar if conflicts stay under 0.5%. Everyone on 10 Mar, with a blog post and in-app tour.",
    friendly: "We start with 5% of Team accounts on 17 February, open it to half on 3 March if conflicts stay rare, and launch to everyone on 10 March with a blog post and a quick tour.",
    explain: "It is the **rollout plan**: three stages, each widened only if conflicts stay under 0.5%.",
  },
  p5: {
    tighten: "Field conflicts resolve last write wins; notes keep both versions. Anything unmergeable lands in a Conflicts tray, so no edit disappears silently.",
    friendly: "If two people edit the same field, the latest change wins. Notes keep both versions, and anything we cannot merge waits in a Conflicts tray for you to review.",
    explain: "It covers **conflicts**: fields take the latest edit, notes keep both, and the rest waits in a tray.",
  },
}

const TLDR: Block = {
  id: "tldr",
  kind: "paragraph",
  text: "TL;DR: Offline mode ships to everyone on 10 March after a staged beta from 17 February. It answers our top support issue, lost edits in the field.",
}

const SUGGESTIONS_SELECTED = ["Make this tighter", "Make it friendlier", "Explain this paragraph"]
const SUGGESTIONS_DOC = ["Add a TL;DR at the top", "Summarize this doc", "Find unclear sentences"]

const quote = (text: string) => (text.length > 48 ? `${text.slice(0, 46).trimEnd()}...` : text)

function copilotReply(prompt: string, blockId?: string): Reply<Change> {
  const block = DOC.find((b) => b.id === blockId)
  const rewrite = blockId ? REWRITES[blockId] : undefined
  if (block && rewrite) {
    if (/explain|mean|why/i.test(prompt))
      return { text: `${rewrite.explain}

Want me to rewrite it tighter or in a friendlier voice?` }
    const friendly = /friend|warm|casual|human|simple/i.test(prompt)
    return {
      text: friendly
        ? "Here is a warmer take that talks to the reader directly and keeps every fact:"
        : "Here is a tighter version. It cuts the hedging and keeps the dates and numbers:",
      payload: { kind: "replace", blockId: block.id, label: friendly ? "Friendlier" : "Tighter", text: friendly ? rewrite.friendly : rewrite.tighten },
    }
  }
  if (/tl;?dr|top|intro/i.test(prompt))
    return {
      text: "Here is a two sentence summary to sit under the title, so readers get the date and the why first:",
      payload: { kind: "insert", afterId: "title", label: "Insert under title", block: TLDR },
    }
  if (/unclear|confus|passive|clar/i.test(prompt))
    return {
      text: "Two sentences slow readers down:\n\n- **Opening paragraph**: three hedges in one sentence (\"at some point\", \"assuming\", \"fairly likely\").\n- **Why now, second paragraph**: passive and formal; it reads like a manual.\n\nSelect either one and ask me to tighten it.",
    }
  return {
    text: "**Offline mode** ships to all mobile users on **10 March**, after a staged beta from 17 February.\n\n- It answers the top support issue: 412 lost edit tickets last quarter.\n- Rollout widens only while conflicts stay under 0.5%.\n- Conflicts never drop work silently; they wait in a tray.",
  }
}

export { DOC, SUGGESTIONS_DOC, SUGGESTIONS_SELECTED, copilotReply, quote }
export type { Block, Change }
