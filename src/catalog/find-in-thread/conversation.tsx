import { FileIcon } from "lucide-react"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { StatusIcon } from "@/components/ui/status-icon"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { Reasoning } from "@/components/ai/reasoning"
import { ThreadItem } from "@/components/ai/thread"
import type { ThreadMapItem } from "@/components/ai/thread-map"

export type Turn = ThreadMapItem & { reasoning?: string; seconds?: number; detail?: string }

const user = (id: string, text: string): Turn => ({ id, role: "user", text })
const reply = (id: string, text: string, extra: Partial<Turn> = {}): Turn => ({ id, role: "assistant", text, ...extra })

/** Three days of closing the March books at a small furniture maker. */
export const MARCH_CLOSE: Turn[] = [
  user("m1", "Start the March close. Payouts, refunds, then the supplier bills."),
  reply("m2", "Starting with payouts. The bank shows **four** transfers from the card processor in March, and the ledger has three. I will find the missing one first, because every later check depends on it."),
  user("m3", "Which one is missing?"),
  reply("m4", "The transfer from 28 March for **$18,204.60**. It landed on 1 April, so the ledger filed it under the wrong month. Moving it back clears the gap.", {
    reasoning: "The amounts match to the cent once the three refunds issued on 28 March are taken off. The date is the only difference, so this is a cutoff problem and not lost money.",
    seconds: 14,
  }),
  user("m5", "Move it back. How do the refunds look?"),
  reply("m6", "Moved. March has **41 refunds** worth $6,318.20. Thirty nine match an order. Two do not:\n\n- A $240.00 refund on 9 March with no order number\n- A $1,120.00 refund on 22 March for a table that was never shipped"),
  user("m7", "The second one is the Alder table. Priya Nair approved it by phone."),
  reply("m8", "Then it needs a note with her name before the books close. I drafted the note, and I need your approval to post a refund above $1,000.", {
    mark: "approval",
    markLabel: "Post a $1,120.00 refund note",
    detail: "Waiting for Jonas Weber",
  }),
  user("m9", "Leave it until Priya confirms. Go on to supplier bills."),
  reply("m10", "I could not open the bill from Oakline Timber. The PDF is password protected, so three lines worth about $4,900 are still unchecked.", {
    mark: "error",
    markLabel: "Could not read oakline-0331.pdf",
    detail: "The file asks for a password",
  }),
  user("m11", "Password is on the vendor card. Try again."),
  reply("m12", "That worked. Oakline billed **$4,912.00** against a purchase order for $4,640.00. The difference is a delivery charge that was not on the order."),
  user("m13", "Is that charge normal for them?"),
  reply("m14", "No. The last eleven bills from Oakline had no delivery charge. The contract says delivery is included above $2,500, so you can ask for the $272.00 back.", {
    reasoning: "Contract section 4 covers delivery. The order is above the threshold. A credit note is cleaner than a refund here, because the next bill is due in nine days.",
    seconds: 9,
  }),
  user("m15", "Write to them."),
  reply("m16", "Draft for Oakline:\n\n> Hello Marta, bill 0331 includes a $272.00 delivery charge. Our contract covers delivery on orders above $2,500. Could you send a credit note?\n\nIt is polite, short and names the clause. Send it from your own address."),
  user("m17", "Sent. Give me a file with every correction so far."),
  reply("m18", "The file lists five corrections with the old value, the new value and who asked for each one.", { mark: "file", markLabel: "march-corrections.csv", detail: "5 rows, 2 KB" }),
  user("m19", "What is still open before we can close?"),
  reply("m20", "Three things:\n\n1. Priya confirms the $1,120.00 refund\n2. Someone claims the $240.00 refund from 9 March\n3. Oakline answers about the credit note\n\nOnly the first two block the close."),
  user("m21", "The $240 one was a sample chair for the Lisbon fair. Marketing pays."),
  reply("m22", "Booked to marketing. That leaves one refund open. Margin for March now reads **31.4%**, up from 30.9% before the corrections."),
  user("m23", "Good. Remind me when Priya answers."),
  reply("m24", "I will. When she confirms the refund, I post the note, lock March and send you the final sheet. Nothing else needs you today."),
]

function Extra({ turn }: { turn: Turn }) {
  if (!turn.mark) return null
  return (
    <Item variant="outline" size="sm" className="mt-3 max-w-sm">
      <ItemMedia>
        {turn.mark === "file" ? <FileIcon aria-hidden className="size-4 text-ink-3" /> : <StatusIcon aria-hidden status={turn.mark === "error" ? "failed" : "waiting"} />}
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{turn.markLabel}</ItemTitle>
        <ItemDescription>{turn.detail}</ItemDescription>
      </ItemContent>
    </Item>
  )
}

export function TurnRow({ turn }: { turn: Turn }) {
  return (
    <ThreadItem messageId={turn.id}>
      {turn.role === "user" ? (
        <Message role="user" animate={false}>{turn.text}</Message>
      ) : (
        <Message role="assistant">
          {turn.reasoning && <Reasoning duration={turn.seconds}>{turn.reasoning}</Reasoning>}
          <MarkdownText text={turn.text} streaming={turn.streaming} />
          <Extra turn={turn} />
        </Message>
      )}
    </ThreadItem>
  )
}
